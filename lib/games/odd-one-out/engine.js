/**
 * Odd One Out — pure game engine.
 *
 * Four Telugu films: three share a person (a director, a music director or a lead
 * actor), one doesn't. The active team taps the odd one out against the clock,
 * then gets a bonus question: what do the other three share? (one of four names).
 *
 *   spotting it: worth sliding from SPOT_START to SPOT_END over the turn, − HINT_COST
 *                if they asked which role the link is (never below MIN_POINTS)
 *   the bonus:   + LINK_BONUS for picking the shared person
 *
 * A wrong tap, or the clock running out, ends the round with nothing. No steals:
 * rounds are short, and the next team gets its own four films.
 *
 * Puzzles are built on the client from the TMDB movie pool (see ./pool.js) and come
 * in on the action, like the time (`now: Date.now()`).
 *
 * Round flow:
 *   ready ──START_TURN──▶ running (spot) ──PICK odd──▶ running (link) ──PICK_LINK──▶ round over
 *                          │  ▲          └─PICK wrong / time up──▶ round over
 *                     PAUSE│  │START_TURN
 *                          ▼  │
 *                         paused
 */

import { addScore, buildTeams, nextTeamIndex } from "../core/teams";
import { DEFAULT_FILM_SET, pickFilmSet } from "../core/popularFilms";
import { pickSeconds } from "../core/turnTime";

export const SPOT_START = 60;
export const SPOT_END = 30;
export const LINK_BONUS = 40;
export const HINT_COST = 20;
export const MIN_POINTS = 10;
const POINT_STEP = 5;
export const TURN_SECONDS_OPTIONS = [20, 30, 45];
export const DEFAULT_TURN_SECONDS = 30;
const TIME_GRACE_MS = 300;

export const ROLE_LABEL = Object.freeze({ director: "a director", music: "a music director", cast: "an actor" });

export const PHASES = Object.freeze({ SETUP: "setup", PLAYING: "playing", ROUND_OVER: "roundOver", FINISHED: "finished" });
export const TURN = Object.freeze({ READY: "ready", RUNNING: "running", PAUSED: "paused" });
/** Inside a running turn: first spot the odd film, then name the link. */
export const STEP = Object.freeze({ SPOT: "spot", LINK: "link" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  START_TURN: "START_TURN",
  PAUSE: "PAUSE",
  HINT: "HINT",
  PICK: "PICK",
  PICK_LINK: "PICK_LINK",
  TIME_UP: "TIME_UP",
  GIVE_UP: "GIVE_UP",
  NEXT_ROUND: "NEXT_ROUND",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    settings: { turnSeconds: DEFAULT_TURN_SECONDS, films: DEFAULT_FILM_SET },
    round: 0,
    activeTeamIndex: 0,
    /** `{ id, films: [{ id, title, year? }] ×4, oddId, link: { id, name, role }, answers, choices: link[] ×4 }` */
    puzzle: null,
    usedLinkIds: [],
    step: STEP.SPOT,
    hint: false,
    /** Points locked in for spotting the odd film (before the bonus). */
    spotPoints: 0,
    turn: { status: TURN.READY, endsAt: null, remainingMs: DEFAULT_TURN_SECONDS * 1000 },
    /** `{ outcome: "solved"|"wrong"|"timeout"|"revealed", teamId, spotPoints, linkPoints, points, pickedId, linkId }` */
    roundResult: null,
    lastEvent: null,
  };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

const isLink = (p) => !!p && typeof p.id === "string" && typeof p.name === "string" && !!ROLE_LABEL[p.role];

export function isValidPuzzle(puzzle) {
  return (
    !!puzzle &&
    typeof puzzle.id === "string" &&
    Array.isArray(puzzle.films) &&
    puzzle.films.length === 4 &&
    puzzle.films.every((f) => typeof f?.id === "string" && typeof f.title === "string") &&
    puzzle.films.some((f) => f.id === puzzle.oddId) &&
    isLink(puzzle.link) &&
    Array.isArray(puzzle.choices) &&
    puzzle.choices.length >= 2 &&
    puzzle.choices.every(isLink) &&
    puzzle.choices.some((c) => c.id === puzzle.link.id)
  );
}

function freshTurn(state) {
  return { status: TURN.READY, endsAt: null, remainingMs: state.settings.turnSeconds * 1000 };
}

function isRunning(state) {
  return state.phase === PHASES.PLAYING && state.turn.status === TURN.RUNNING;
}

export function remainingMs(state, now) {
  return state.turn.status === TURN.RUNNING ? Math.max(0, state.turn.endsAt - now) : state.turn.remainingMs;
}

/** What spotting the odd film is worth with `left` ms on the clock. */
export function spotWorth(state, left) {
  const totalMs = state.settings.turnSeconds * 1000;
  const elapsed = Math.min(1, Math.max(0, (totalMs - left) / totalMs));
  const raw = SPOT_START - (SPOT_START - SPOT_END) * elapsed;
  const worth = Math.max(SPOT_END, Math.ceil(raw / POINT_STEP) * POINT_STEP);
  return Math.max(MIN_POINTS, worth - (state.hint ? HINT_COST : 0));
}

function deal(state, { puzzle, recycled, teamIndex, round }) {
  return {
    ...state,
    phase: PHASES.PLAYING,
    round,
    activeTeamIndex: teamIndex,
    puzzle,
    usedLinkIds: [...state.usedLinkIds.filter((id) => id !== puzzle.id), puzzle.id],
    step: STEP.SPOT,
    hint: false,
    spotPoints: 0,
    turn: freshTurn(state),
    roundResult: null,
    lastEvent: makeEvent(state, { type: recycled ? "links-recycled" : "round-start" }),
  };
}

function endRound(state, result, event) {
  const teamId = state.teams[state.activeTeamIndex].id;
  return {
    ...state,
    phase: PHASES.ROUND_OVER,
    teams: result.points ? addScore(state.teams, teamId, result.points) : state.teams,
    turn: freshTurn(state),
    roundResult: { teamId, spotPoints: 0, linkPoints: 0, points: 0, pickedId: null, linkId: null, ...result },
    lastEvent: makeEvent(state, { teamId, ...event }),
  };
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP || !isValidPuzzle(action.puzzle)) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < 1) return state;
      const turnSeconds = pickSeconds(action.settings?.turnSeconds, TURN_SECONDS_OPTIONS, DEFAULT_TURN_SECONDS);
      return deal({ ...state, teams, settings: { turnSeconds, films: pickFilmSet(action.settings?.films) } }, { puzzle: action.puzzle, recycled: !!action.recycled, teamIndex: 0, round: 1 });
    }

    case ACTIONS.START_TURN: {
      if (state.phase !== PHASES.PLAYING || state.turn.status === TURN.RUNNING) return state;
      return { ...state, turn: { status: TURN.RUNNING, endsAt: action.now + state.turn.remainingMs, remainingMs: state.turn.remainingMs } };
    }

    case ACTIONS.PAUSE: {
      if (!isRunning(state)) return state;
      return { ...state, turn: { status: TURN.PAUSED, endsAt: null, remainingMs: Math.max(0, state.turn.endsAt - action.now) } };
    }

    case ACTIONS.HINT: {
      if (!isRunning(state) || state.step !== STEP.SPOT || state.hint) return state;
      return { ...state, hint: true, lastEvent: makeEvent(state, { type: "hint" }) };
    }

    case ACTIONS.PICK: {
      if (!isRunning(state) || state.step !== STEP.SPOT || action.now > state.turn.endsAt + TIME_GRACE_MS) return state;
      if (!state.puzzle.films.some((f) => f.id === action.filmId)) return state;
      if (action.filmId !== state.puzzle.oddId) {
        return endRound(state, { outcome: "wrong", pickedId: action.filmId }, { type: "wrong" });
      }
      const spotPoints = spotWorth(state, remainingMs(state, action.now));
      return { ...state, step: STEP.LINK, spotPoints, lastEvent: makeEvent(state, { type: "spotted", points: spotPoints }) };
    }

    case ACTIONS.PICK_LINK: {
      if (!isRunning(state) || state.step !== STEP.LINK) return state;
      if (!state.puzzle.choices.some((c) => c.id === action.linkId)) return state;
      const right = action.linkId === state.puzzle.link.id;
      const linkPoints = right ? LINK_BONUS : 0;
      return endRound(
        state,
        { outcome: "solved", pickedId: state.puzzle.oddId, linkId: action.linkId, spotPoints: state.spotPoints, linkPoints, points: state.spotPoints + linkPoints },
        { type: right ? "linked" : "missed-link" },
      );
    }

    case ACTIONS.TIME_UP: {
      if (!isRunning(state) || action.now < state.turn.endsAt - TIME_GRACE_MS) return state;
      // Out of time on the bonus: the spot still counts.
      if (state.step === STEP.LINK) {
        return endRound(
          state,
          { outcome: "solved", pickedId: state.puzzle.oddId, spotPoints: state.spotPoints, points: state.spotPoints },
          { type: "timeout" },
        );
      }
      return endRound(state, { outcome: "timeout" }, { type: "timeout" });
    }

    case ACTIONS.GIVE_UP: {
      if (state.phase !== PHASES.PLAYING) return state;
      return endRound(state, { outcome: "revealed" }, { type: "revealed" });
    }

    case ACTIONS.NEXT_ROUND: {
      if (state.phase !== PHASES.ROUND_OVER || !isValidPuzzle(action.puzzle)) return state;
      return deal(state, {
        puzzle: action.puzzle,
        recycled: !!action.recycled,
        teamIndex: nextTeamIndex(state.activeTeamIndex, state.teams.length),
        round: state.round + 1,
      });
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.PLAYING && state.phase !== PHASES.ROUND_OVER) return state;
      return { ...state, phase: PHASES.FINISHED, turn: freshTurn(state), lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), teams: state.teams.map((team) => ({ ...team, score: 0 })), settings: state.settings, usedLinkIds: state.usedLinkIds };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

/** On load: a timer that was running when the page closed comes back paused. */
export function migrateState(saved, { now } = {}) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved };
  state.settings = { turnSeconds: pickSeconds(saved.settings?.turnSeconds, TURN_SECONDS_OPTIONS, DEFAULT_TURN_SECONDS), films: pickFilmSet(saved.settings?.films) };
  if (state.turn?.status === TURN.RUNNING) {
    state.turn = { status: TURN.PAUSED, endsAt: null, remainingMs: Math.max(0, (state.turn.endsAt ?? 0) - (now ?? 0)) };
  }
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.usedLinkIds)) return false;
  if (state.phase === PHASES.PLAYING || state.phase === PHASES.ROUND_OVER) {
    if (!isValidPuzzle(state.puzzle) || state.teams.length < 1 || state.activeTeamIndex >= state.teams.length) return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Selectors                                                            */
/* ------------------------------------------------------------------ */

export function selectActiveTeam(state) {
  return state.teams[state.activeTeamIndex] ?? null;
}

export function selectTeam(state, teamId) {
  return state.teams.find((team) => team.id === teamId) ?? null;
}

export function selectFilm(state, filmId) {
  return state.puzzle?.films.find((f) => f.id === filmId) ?? null;
}

/** "Directed by X", "Music by X", "Starring X". */
export function linkPhrase(link) {
  if (!link) return "";
  if (link.role === "director") return `Directed by ${link.name}`;
  if (link.role === "music") return `Music by ${link.name}`;
  return `Starring ${link.name}`;
}

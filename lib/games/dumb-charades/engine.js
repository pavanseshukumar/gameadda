/**
 * Dumb Charades — pure game engine.
 *
 * Teams take turns. On a turn one player (the actor) secretly sees a Telugu
 * film, then acts it out without a word while their team shouts guesses. The
 * actor taps "Guessed it!" for a point; if the clock runs out, no point and the
 * film is revealed. There's no pass: you act until it's guessed or time's up.
 *
 *   ready ──PEEK──▶ peek ──START──▶ acting ──GOT / TIME_UP──▶ result ──NEXT──▶ ready … finished
 *
 * Purity: randomness and time come in on the action (`seed`, `now`).
 */

import { isTurnCount } from "../game-night/turns";
import { addScore, buildTeams, nextTeamIndex } from "../core/teams";
import { createRandom } from "../core/shuffle";
import { ERAS, getMovie, movieIdsIn } from "./movies";
import { DEFAULT_FILM_SET, pickFilmSet } from "../core/popularFilms";
import { pickSeconds } from "../core/turnTime";

export const MIN_TEAMS = 2;
export const TURN_SECONDS_OPTIONS = [60, 90, 120];
export const ROUND_OPTIONS = [2, 3, 5];
export const DEFAULTS = Object.freeze({ turnSeconds: 90, rounds: 3, eras: ERAS.map((e) => e.id), films: DEFAULT_FILM_SET });
/** A tap that lands this soon after time runs out still counts. */
const GRACE_MS = 400;

export const PHASES = Object.freeze({
  SETUP: "setup",
  READY: "ready",
  PEEK: "peek",
  ACTING: "acting",
  RESULT: "result",
  FINISHED: "finished",
});

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  PEEK: "PEEK",
  START: "START",
  GOT: "GOT",
  TIME_UP: "TIME_UP",
  NEXT: "NEXT",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    settings: { ...DEFAULTS, eras: [...DEFAULTS.eras] },
    round: 0,
    activeTeamIndex: 0,
    /** Teams that have finished their turn this round. */
    turnInRound: 0,
    movieId: null,
    endsAt: null,
    /** How the last turn went: `{ got, ms }`. */
    last: null,
    /** Films already acted, so they don't come round again until the pool runs dry. */
    usedIds: [],
    lastEvent: null,
  };
}

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function sanitizeSettings(raw = {}) {
  const known = ERAS.map((e) => e.id);
  const eras = Array.isArray(raw.eras) ? raw.eras.filter((id) => known.includes(id)) : [];
  return {
    turnSeconds: pickSeconds(raw.turnSeconds, TURN_SECONDS_OPTIONS, DEFAULTS.turnSeconds),
    // Any of the setup screen's options, or a game night's own number.
    rounds: isTurnCount(raw.rounds) ? raw.rounds : DEFAULTS.rounds,
    eras: eras.length ? eras : [...DEFAULTS.eras],
    films: pickFilmSet(raw.films),
  };
}

/** A film from the chosen eras and film set that hasn't been acted yet (starting over once they all have). */
function drawMovie(state, seed) {
  const pool = movieIdsIn(state.settings.eras, state.settings.films);
  const fresh = pool.filter((id) => !state.usedIds.includes(id));
  const from = fresh.length ? fresh : pool;
  const id = from[Math.floor(createRandom(seed)() * from.length)];
  const usedIds = fresh.length ? [...state.usedIds, id] : [...state.usedIds.filter((u) => !pool.includes(u)), id];
  return { id, usedIds };
}

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < MIN_TEAMS) return state;
      return {
        ...createInitialState(),
        phase: PHASES.READY,
        teams,
        settings: sanitizeSettings(action.settings),
        round: 1,
        usedIds: state.usedIds,
        lastEvent: makeEvent(state, { type: "start" }),
      };
    }

    case ACTIONS.PEEK: {
      // The actor takes the phone and looks at their film.
      if (state.phase !== PHASES.READY) return state;
      const { id, usedIds } = drawMovie(state, action.seed);
      return { ...state, phase: PHASES.PEEK, movieId: id, usedIds };
    }

    case ACTIONS.START: {
      if (state.phase !== PHASES.PEEK) return state;
      return { ...state, phase: PHASES.ACTING, endsAt: action.now + state.settings.turnSeconds * 1000, lastEvent: makeEvent(state, { type: "go" }) };
    }

    case ACTIONS.GOT: {
      if (state.phase !== PHASES.ACTING || action.now > state.endsAt + GRACE_MS) return state;
      const team = state.teams[state.activeTeamIndex];
      const ms = state.settings.turnSeconds * 1000 - Math.max(0, state.endsAt - action.now);
      return {
        ...state,
        phase: PHASES.RESULT,
        teams: addScore(state.teams, team.id, 1),
        endsAt: null,
        last: { got: true, ms },
        lastEvent: makeEvent(state, { type: "got", teamId: team.id }),
      };
    }

    case ACTIONS.TIME_UP: {
      if (state.phase !== PHASES.ACTING || action.now < state.endsAt) return state;
      return { ...state, phase: PHASES.RESULT, endsAt: null, last: { got: false, ms: null }, lastEvent: makeEvent(state, { type: "timeUp" }) };
    }

    case ACTIONS.NEXT: {
      if (state.phase !== PHASES.RESULT) return state;
      const turnInRound = state.turnInRound + 1;
      const roundDone = turnInRound >= state.teams.length;
      if (roundDone && state.round >= state.settings.rounds) {
        return { ...state, phase: PHASES.FINISHED, movieId: null, lastEvent: makeEvent(state, { type: "finished" }) };
      }
      return {
        ...state,
        phase: PHASES.READY,
        round: roundDone ? state.round + 1 : state.round,
        turnInRound: roundDone ? 0 : turnInRound,
        activeTeamIndex: nextTeamIndex(state.activeTeamIndex, state.teams.length),
        movieId: null,
        last: null,
      };
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      return { ...state, phase: PHASES.FINISHED, endsAt: null, movieId: null };
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        teams: state.teams.map((team) => ({ ...team, score: 0 })),
        settings: state.settings,
        usedIds: state.usedIds,
      };
    }

    default:
      return state;
  }
}

export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  return { ...createInitialState(), ...saved };
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.usedIds)) return false;
  if (state.phase !== PHASES.SETUP && state.phase !== PHASES.FINISHED) {
    if (state.teams.length < MIN_TEAMS || state.activeTeamIndex >= state.teams.length) return false;
  }
  if ([PHASES.PEEK, PHASES.ACTING, PHASES.RESULT].includes(state.phase) && !getMovie(state.movieId)) return false;
  if (state.phase === PHASES.ACTING && !Number.isFinite(state.endsAt)) return false;
  return true;
}

export const selectActiveTeam = (state) => state.teams[state.activeTeamIndex] ?? null;
export const selectMovie = (state) => getMovie(state.movieId);
export const remainingMs = (state, now) => (state.endsAt ? Math.max(0, state.endsAt - now) : 0);

/**
 * Jersey Journey — pure engine. Name the IPL player from the teams he played for, in order.
 *
 * A card starts with his first team. A wrong guess shows the next one; once every team is
 * out, it shows a hint instead, so a miss always gives something new. The next team or a
 * hint can also be taken without guessing. Points start at START_POINTS; each extra team
 * takes off STOP_COST and each hint HINT_COST, never below MIN_POINTS. A name we can't
 * place, or one that fits several players, costs nothing.
 *
 * Every team plays one card a round, always in the same order. Only players who changed
 * teams are in it, and Cricsheet's current names stand for a franchise's older ones
 * (Delhi Daredevils are Delhi Capitals).
 *
 * Purity: anything random or time-based comes in on the action.
 *
 *   ready ──START_TURN──▶ playing ──(GUESS, NEXT_STOP, HINT…)── right guess, GIVE_UP, TIME_UP ──▶ result ──NEXT_TURN──▶ ready
 */

import { addScore, buildTeams, nextTeamIndex } from "../core/teams";
import { drawWithoutRepeat } from "../core/random";
import { pickSeconds } from "../core/turnTime";
import { playersNamed } from "./nameGuess";
import { PLAYERS, fame, formatCount, getPlayer, plural, positionOf } from "./players";

export const START_POINTS = 100;
export const STOP_COST = 15;
export const HINT_COST = 10;
export const MIN_POINTS = 20;

/** Seconds per card. 0 = no timer. */
export const TURN_SECONDS_OPTIONS = [0, 45, 60, 90];
export const DEFAULT_TURN_SECONDS = 60;
const TIME_GRACE_MS = 300;

/** In the order a wrong guess gives them out, once every team is showing. */
export const HINTS = Object.freeze([
  { key: "position", label: "Position" },
  { key: "years", label: "Years" },
  { key: "numbers", label: "Career" },
  { key: "initials", label: "Initials" },
]);

export const PHASES = Object.freeze({
  SETUP: "setup",
  READY: "ready",
  PLAYING: "playing",
  RESULT: "result",
  FINISHED: "finished",
});

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  START_TURN: "START_TURN",
  GUESS: "GUESS",
  NEXT_STOP: "NEXT_STOP",
  HINT: "HINT",
  GIVE_UP: "GIVE_UP",
  TIME_UP: "TIME_UP",
  NEXT_TURN: "NEXT_TURN",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

/* ------------------------------------------------------------------ */
/* Cards                                                                */
/* ------------------------------------------------------------------ */

/**
 * His teams in order, a team twice when he went back: Chennai, Gujarat Lions, Chennai.
 * A season missed at the same team isn't a move, so those years stay together.
 *
 * @returns {{ team: string, years: string }[]}
 */
export function trailOf(player) {
  const stints = player.teams
    .flatMap(([team, years]) => years.split(", ").map((span) => ({ team, years: span })))
    .sort((a, b) => Number(a.years.slice(0, 4)) - Number(b.years.slice(0, 4)));
  const trail = [];
  for (const stint of stints) {
    if (trail.at(-1)?.team === stint.team) trail.at(-1).years += `, ${stint.years}`;
    else trail.push({ ...stint });
  }
  return trail;
}

function numbersOf(p) {
  const runs = `${formatCount(p.runs)} runs`;
  const wickets = plural(p.wickets, "wicket");
  const position = positionOf(p);
  const best = position === "All-rounder" ? `${runs}, ${wickets}` : position === "Bowler" ? wickets : runs;
  return `${best} in ${plural(p.matches, "match", "matches")}`;
}

const TRAILS = new Map(PLAYERS.map((p) => [p.id, trailOf(p)]));
const sameTrail = (a, b) => TRAILS.get(a).map((s) => s.team).join() === TRAILS.get(b).map((s) => s.team).join();

/** The big names first, so the default deck is players everyone has heard of. */
const STAR_COUNT = 60;
const MOVERS = PLAYERS.filter((p) => TRAILS.get(p.id).length > 1).sort((a, b) => fame(b) - fame(a));
const moverIds = new Set(MOVERS.map((p) => p.id));

export const DECKS = Object.freeze([
  { value: "stars", label: "Stars", ids: MOVERS.slice(0, STAR_COUNT).map((p) => p.id) },
  { value: "all", label: `All ${MOVERS.length}`, ids: MOVERS.map((p) => p.id) },
]);
const pickDeck = (value) => DECKS.find((d) => d.value === value) ?? DECKS[0];

/** @returns {{ id: string, answer: string, trail: { team: string, years: string }[], hints: Record<string, string> } | null} */
export function selectCard(state) {
  const player = getPlayer(state.cardId);
  if (!player) return null;
  const initials = player.name.split(/\s+/).map((word) => `${word[0]}.`).join(" ");
  return {
    id: player.id,
    answer: player.name,
    trail: TRAILS.get(player.id),
    hints: { position: positionOf(player), years: "Shown by each team", numbers: numbersOf(player), initials },
  };
}

/* ------------------------------------------------------------------ */
/* Engine                                                               */
/* ------------------------------------------------------------------ */

const points = (stops, hints) => Math.max(MIN_POINTS, START_POINTS - (stops - 1) * STOP_COST - hints * HINT_COST);
/** What a right guess is worth now, and what the next team or hint would take off it. */
export const worthNow = (state) => points(state.stops, state.hints.length);
export const stopCost = (state) => worthNow(state) - points(state.stops + 1, state.hints.length);
export const hintCost = (state) => worthNow(state) - points(state.stops, state.hints.length + 1);

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    settings: { turnSeconds: DEFAULT_TURN_SECONDS, deck: DECKS[0].value },
    round: 0,
    /** How many teams have played this round (0 … teams − 1). */
    turnInRound: 0,
    activeTeamIndex: 0,
    /** The player's id. */
    cardId: null,
    usedIds: [],
    /** How many of his teams are showing. */
    stops: 1,
    /** Hint keys taken, oldest first. */
    hints: [],
    /** Ids of the players guessed wrongly on this card. */
    guesses: [],
    endsAt: null,
    /** `{ teamId, outcome: "got"|"missed"|"timeout", stops, hints, points }` */
    result: null,
    /** This round's results by team id. */
    roundResults: {},
    lastEvent: null,
  };
}

const makeEvent = (state, event) => ({ seq: (state.lastEvent?.seq ?? 0) + 1, ...event });

function deal(state, teamIndex, seed) {
  const draw = drawWithoutRepeat(pickDeck(state.settings.deck).ids, state.usedIds, seed, state.cardId);
  return {
    ...state,
    phase: PHASES.READY,
    activeTeamIndex: teamIndex,
    cardId: draw.id,
    usedIds: draw.usedIds,
    stops: 1,
    hints: [],
    guesses: [],
    endsAt: null,
    result: null,
    lastEvent: null,
  };
}

function finishCard(state, outcome) {
  const team = state.teams[state.activeTeamIndex];
  const won = outcome === "got" ? worthNow(state) : 0;
  const result = { teamId: team.id, outcome, stops: state.stops, hints: state.hints.length, points: won };
  return {
    ...state,
    teams: won ? addScore(state.teams, team.id, won) : state.teams,
    phase: PHASES.RESULT,
    endsAt: null,
    result,
    roundResults: { ...state.roundResults, [team.id]: result },
    lastEvent: makeEvent(state, { type: outcome }),
  };
}

const stopsLeft = (state) => TRAILS.get(state.cardId).length - state.stops;

function guess(state, text) {
  const ids = playersNamed(text);
  const said = (type, extra) => ({ ...state, lastEvent: makeEvent(state, { type, guess: text, ...extra }) });
  if (!ids.length) return said("unknown");
  if (ids.length > 1) return said("unclear");
  const [id] = ids;
  if (id === state.cardId) return finishCard(state, "got");
  const { name } = getPlayer(id);
  if (state.guesses.includes(id)) return said("repeat", { guess: name });

  const next = { ...state, guesses: [...state.guesses, id] };
  const hint = HINTS.find((h) => !state.hints.includes(h.key));
  let shows = null;
  if (stopsLeft(state) > 0) {
    next.stops += 1;
    shows = "team";
  } else if (hint) {
    next.hints = [...state.hints, hint.key];
    shows = "hint";
  }
  next.lastEvent = makeEvent(state, { type: "wrong", guess: name, shows, sameTrail: shows !== "team" && sameTrail(id, state.cardId) });
  return next;
}

export function reducer(state, action) {
  const playing = state.phase === PHASES.PLAYING;
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < 1) return state;
      const settings = {
        turnSeconds: pickSeconds(action.settings?.turnSeconds, TURN_SECONDS_OPTIONS, DEFAULT_TURN_SECONDS),
        deck: pickDeck(action.settings?.deck).value,
      };
      return deal({ ...state, teams, settings, round: 1, turnInRound: 0, roundResults: {} }, 0, action.seed ?? 0);
    }

    case ACTIONS.START_TURN: {
      if (state.phase !== PHASES.READY) return state;
      const seconds = state.settings.turnSeconds;
      return {
        ...state,
        phase: PHASES.PLAYING,
        endsAt: seconds ? (action.now ?? 0) + seconds * 1000 : null,
        lastEvent: makeEvent(state, { type: "turn-start" }),
      };
    }

    case ACTIONS.GUESS: {
      if (!playing || (state.endsAt != null && (action.now ?? 0) > state.endsAt + TIME_GRACE_MS)) return state;
      const text = String(action.text ?? "").trim().slice(0, 60);
      return text ? guess(state, text) : state;
    }

    case ACTIONS.NEXT_STOP: {
      if (!playing || stopsLeft(state) < 1) return state;
      return { ...state, stops: state.stops + 1, lastEvent: makeEvent(state, { type: "stop" }) };
    }

    case ACTIONS.HINT: {
      if (!playing || state.hints.includes(action.hint) || !HINTS.some((h) => h.key === action.hint)) return state;
      return { ...state, hints: [...state.hints, action.hint], lastEvent: makeEvent(state, { type: "hint" }) };
    }

    case ACTIONS.GIVE_UP:
      return playing ? finishCard(state, "missed") : state;

    case ACTIONS.TIME_UP: {
      if (!playing || state.endsAt == null || (action.now ?? 0) < state.endsAt - TIME_GRACE_MS) return state;
      return finishCard(state, "timeout");
    }

    case ACTIONS.NEXT_TURN: {
      if (state.phase !== PHASES.RESULT) return state;
      const played = state.turnInRound + 1;
      const nextTeam = nextTeamIndex(state.activeTeamIndex, state.teams.length);
      if (played < state.teams.length) return deal({ ...state, turnInRound: played }, nextTeam, action.seed ?? 0);
      return deal({ ...state, round: state.round + 1, turnInRound: 0, roundResults: {} }, nextTeam, action.seed ?? 0);
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      return { ...state, phase: PHASES.FINISHED, endsAt: null, lastEvent: null };
    }

    case ACTIONS.NEW_GAME:
      return { ...createInitialState(), teams: state.teams.map((t) => ({ ...t, score: 0 })), settings: state.settings, usedIds: state.usedIds };

    default:
      return state;
  }
}

/** On load: a running clock can't be trusted across a reload, so the turn waits to start again, with what was showing. */
export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved };
  state.settings = { ...state.settings, deck: pickDeck(saved.settings?.deck).value };
  return state.phase === PHASES.PLAYING ? { ...state, phase: PHASES.READY, endsAt: null } : state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object" || !Object.values(PHASES).includes(state.phase)) return false;
  if (![state.teams, state.usedIds, state.hints, state.guesses].every(Array.isArray)) return false;
  if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return true;
  // A refreshed snapshot can drop a player, or some of his teams, from under a saved game.
  if (!moverIds.has(state.cardId) || !(state.stops >= 1) || stopsLeft(state) < 0 || !state.guesses.every(getPlayer)) return false;
  return state.teams.length >= 1 && state.activeTeamIndex < state.teams.length;
}

export const selectActiveTeam = (state) => state.teams[state.activeTeamIndex] ?? null;
/** The team after this turn, or null when the round is complete. */
export const selectNextTeam = (state) =>
  state.turnInRound + 1 >= state.teams.length ? null : state.teams[nextTeamIndex(state.activeTeamIndex, state.teams.length)];

/**
 * Treasure Map — pure game engine. A hide-and-seek game for 2–8 players where
 * the phone is the treasure.
 *
 * Each round one player hides the phone while everyone else closes their eyes,
 * then taps Start and walks away. The hunt clock starts there and then, with a
 * horn, and the phone chirps every `intervalSec` seconds (at a random volume if
 * tricky volume is on), so the seekers can follow the sound. Whoever
 * finds it taps "Found it!" and says who they are. Quick finds score more (3, 2
 * or 1 by how much time was left); if the clock runs out, the hider scores 3.
 * Everyone hides in turn; most points at the end wins.
 *
 *   setup ──START_GAME──▶ ready ──START_HUNT──▶ hunting ──FOUND / TIME_UP──▶ result ──NEXT──▶ ready … ▶ finished
 *
 * The chirps are the client's business; the engine keeps whose turn it is, the
 * clocks (as timestamps, so a reload picks up where it was) and the points.
 */

import { pickSeconds } from "../core/turnTime";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const PLAYER_COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

/** Seconds the seekers get. */
export const HUNT_OPTIONS = [60, 120, 180];
export const HUNT_LIMITS = Object.freeze({ min: 60, max: 1800, step: 30 });
/** How many times each player hides. */
export const TURN_OPTIONS = [1, 2];
/** Seconds between chirps. */
export const INTERVAL_OPTIONS = [5, 10, 15, 20, 30];
/** At most half the shortest hunt, so every hunt has chirps to follow. */
export const INTERVAL_LIMITS = Object.freeze({ min: 3, max: 30, step: 1 });
export const DEFAULT_SETTINGS = Object.freeze({ huntSec: 120, intervalSec: 10, trickyVolume: true, turns: 1 });
/** Old saves had a chirps level instead of an interval. */
const CHIRPS_TO_INTERVAL = { easy: 5, normal: 10, hard: 15 };

/** The hider's prize when nobody finds it. */
export const HIDER_POINTS = 3;

export const PHASES = Object.freeze({
  SETUP: "setup",
  READY: "ready",
  HUNTING: "hunting",
  RESULT: "result",
  FINISHED: "finished",
});

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  START_HUNT: "START_HUNT",
  FOUND: "FOUND",
  TIME_UP: "TIME_UP",
  NEXT: "NEXT",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, score, finds, hides }`: finds made, and hides nobody cracked. */
    players: [],
    settings: { ...DEFAULT_SETTINGS },
    /** 1-based; total rounds is players × turns. */
    round: 0,
    hiderId: null,
    /** When the hunt started / ends (timestamps, ms). */
    huntStartedAt: null,
    huntEndsAt: null,
    /** `{ hiderId, finderId, foundAfterMs, points, scorerId }` for the round just played. */
    last: null,
    history: [],
    winnerId: null,
    lastEvent: null,
  };
}

/** Settings from the setup screen or a save, with anything unknown back to the default. */
export function normalizeSettings(input) {
  const s = input ?? {};
  const fromChirps = CHIRPS_TO_INTERVAL[s.chirps];
  return {
    huntSec: pickSeconds(s.huntSec, HUNT_OPTIONS, DEFAULT_SETTINGS.huntSec, HUNT_LIMITS),
    intervalSec: pickSeconds(s.intervalSec, INTERVAL_OPTIONS, fromChirps ?? DEFAULT_SETTINGS.intervalSec, INTERVAL_LIMITS),
    trickyVolume: typeof s.trickyVolume === "boolean" ? s.trickyVolume : DEFAULT_SETTINGS.trickyVolume,
    turns: TURN_OPTIONS.includes(s.turns) ? s.turns : DEFAULT_SETTINGS.turns,
  };
}

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

export const selectPlayer = (state, id) => state.players.find((p) => p.id === id) ?? null;
export const totalRounds = (state) => state.players.length * state.settings.turns;
/** Everyone but the hider. */
export const selectSeekers = (state) => state.players.filter((p) => p.id !== state.hiderId);

/** Points for a find: 3 with over two thirds of the hunt left, 2 with over a third, else 1. */
export function findPoints(remainingMs, huntMs) {
  const share = remainingMs / huntMs;
  if (share > 2 / 3) return 3;
  if (share > 1 / 3) return 2;
  return 1;
}

/** Players by points, then finds, best first. */
export function selectStandings(state) {
  return state.players
    .map((p, i) => ({ p, i }))
    .sort((x, y) => y.p.score - x.p.score || y.p.finds - x.p.finds || x.i - y.i)
    .map(({ p }) => p);
}

function clearClocks(state) {
  return { ...state, huntStartedAt: null, huntEndsAt: null };
}

function finishRound(state, finderId, now) {
  const huntMs = state.settings.huntSec * 1000;
  const foundAfterMs = Math.max(0, Math.min(huntMs, now - state.huntStartedAt));
  const found = finderId != null;
  const points = found ? findPoints(huntMs - foundAfterMs, huntMs) : HIDER_POINTS;
  const scorerId = found ? finderId : state.hiderId;
  const players = state.players.map((p) => {
    if (p.id !== scorerId) return p;
    return found ? { ...p, score: p.score + points, finds: p.finds + 1 } : { ...p, score: p.score + points, hides: p.hides + 1 };
  });
  const last = { hiderId: state.hiderId, finderId: found ? finderId : null, foundAfterMs: found ? foundAfterMs : null, points, scorerId };
  return {
    ...clearClocks(state),
    players,
    phase: PHASES.RESULT,
    last,
    history: [...state.history, last],
    lastEvent: makeEvent(state, { type: found ? "found" : "timeUp", scorerId }),
  };
}

function finish(state) {
  const [first, second] = selectStandings(state);
  const winnerId = first && first.score > 0 && (first.score !== second?.score || first.finds !== second?.finds) ? first.id : null;
  return { ...clearClocks(state), phase: PHASES.FINISHED, winnerId, lastEvent: makeEvent(state, { type: "finished" }) };
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const settings = normalizeSettings(action.settings);
      const players = (action.players ?? []).slice(0, MAX_PLAYERS).map((draft, index) => ({
        id: String(draft.id),
        name: draft.name?.trim() || defaultPlayerName(index),
        color: playerColor(index),
        score: 0,
        finds: 0,
        hides: 0,
      }));
      if (players.length < MIN_PLAYERS) return state;
      return {
        ...createInitialState(),
        phase: PHASES.READY,
        players,
        settings,
        round: 1,
        hiderId: players[0].id,
        lastEvent: makeEvent(state, { type: "start" }),
      };
    }

    case ACTIONS.START_HUNT: {
      // The hider has hidden the phone and tapped Start: the clock runs from now.
      if (state.phase !== PHASES.READY) return state;
      return {
        ...state,
        phase: PHASES.HUNTING,
        huntStartedAt: action.now,
        huntEndsAt: action.now + state.settings.huntSec * 1000,
        lastEvent: makeEvent(state, { type: "hunt" }),
      };
    }

    case ACTIONS.FOUND: {
      if (state.phase !== PHASES.HUNTING) return state;
      const finder = selectPlayer(state, action.finderId);
      if (!finder || finder.id === state.hiderId) return state;
      // Tapped after the clock ran out: too late.
      if (action.now > state.huntEndsAt) return finishRound(state, null, state.huntEndsAt);
      return finishRound(state, finder.id, action.now);
    }

    case ACTIONS.TIME_UP: {
      if (state.phase !== PHASES.HUNTING || action.now < state.huntEndsAt) return state;
      return finishRound(state, null, state.huntEndsAt);
    }

    case ACTIONS.NEXT: {
      if (state.phase !== PHASES.RESULT) return state;
      if (state.round >= totalRounds(state)) return finish(state);
      const round = state.round + 1;
      return {
        ...state,
        phase: PHASES.READY,
        round,
        hiderId: state.players[(round - 1) % state.players.length].id,
        last: null,
        lastEvent: makeEvent(state, { type: "round", round }),
      };
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      return finish(state);
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        players: state.players.map((p) => ({ ...p, score: 0, finds: 0, hides: 0 })),
        settings: state.settings,
      };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

/** Clocks are timestamps, so a reload mid-hunt carries on where it was. */
export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved, settings: normalizeSettings(saved.settings) };
  // Saves from when there was a separate hiding countdown: start that round again.
  if (state.phase === "hiding") Object.assign(state, { phase: PHASES.READY, huntStartedAt: null, huntEndsAt: null });
  delete state.hideEndsAt;
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.players) || !Array.isArray(state.history)) return false;
  if (state.phase === PHASES.HUNTING && typeof state.huntEndsAt !== "number") return false;
  if (state.phase !== PHASES.SETUP && state.phase !== PHASES.FINISHED && !state.players.some((p) => p.id === state.hiderId)) return false;
  return true;
}

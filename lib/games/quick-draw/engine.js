/**
 * Quick Draw — pure game engine. A reaction game for 2–4 players on one phone.
 *
 * The phone lies flat in the middle; each player gets a zone of the screen.
 * After a random wait the screen turns green, and the first tap wins the point.
 * Tap before green (including on any fake-out, or within FALSE_START_MS of
 * green, which can only be a guess) and you're out of that draw;
 * everyone else keeps waiting. If all but one player jump early, the last one
 * still waiting gets the point. First to `target` points wins.
 *
 *   setup ──START_GAME──▶ play: ready ──ARM──▶ armed ──TAP (winner)──▶ point ──ARM──▶ armed … ▶ finished
 *
 * Randomness and time come in on actions (`random`, `now`), never from inside.
 */

import { createRandom } from "../core/shuffle";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 4;
export const PLAYER_COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981"];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

export const TARGET_OPTIONS = [3, 5, 7];
/** How many fakes a draw can have: none, some (0–2) or lots (1–4). */
export const FAKES_OPTIONS = ["none", "some", "lots"];
const FAKE_COUNTS = { none: [0, 0], some: [0, 2], lots: [1, 4] };
export const DEFAULT_SETTINGS = Object.freeze({ target: 5, fakes: "some" });
/** The wait before green, in ms (a second or two longer with lots of fakes). */
export const MIN_WAIT_MS = 1500;
export const MAX_WAIT_MS = 6000;
/**
 * Nobody reacts faster than this: a tap within it of green was a guess, and
 * counts as jumping early (the same false-start rule as a sprint start).
 */
export const FALSE_START_MS = 100;
/**
 * Fake-outs, and how long each shows (ms). Only real green counts; tapping on any
 * of these is jumping early.
 *   yellow  "Not yet!" on yellow
 *   red     "TAP!", but on red
 *   blue    "TAP!", but on blue
 *   teal    "TAP!" on a teal that's nearly green
 *   flicker a split-second flash of near-green
 *   buzz    the phone buzzes as if it went green; the screen stays dark
 */
export const FAKES = Object.freeze({ yellow: 380, red: 450, blue: 450, teal: 340, flicker: 110, buzz: 0 });
const FAKE_KINDS = Object.keys(FAKES);
/** Breathing room after each fake, so they don't run together. */
const FAKE_GAP_MS = 450;

export const PHASES = Object.freeze({ SETUP: "setup", PLAY: "play", FINISHED: "finished" });
export const DUEL = Object.freeze({ READY: "ready", ARMED: "armed", POINT: "point" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  ARM: "ARM",
  TAP: "TAP",
  CANCEL: "CANCEL",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, score, best }`: best is the fastest winning reaction in ms (or null). */
    players: [],
    settings: { ...DEFAULT_SETTINGS },
    /** Draws played so far. */
    draws: 0,
    duel: freshDuel(),
    winnerId: null,
    lastEvent: null,
  };
}

/**
 * `{ status, goAt, decoys, fouls, point }`: decoys are the draw's fake-outs,
 * `{ at, kind }` in time order; fouls are players who jumped early
 * this draw; point is `{ winnerId, reactionMs }` (reactionMs null when the
 * point was won because everyone else jumped).
 */
function freshDuel() {
  return { status: DUEL.READY, goAt: null, decoys: [], fouls: [], point: null };
}

/** The fakes setting, reading saves from before it had levels (decoys: true/false). */
function fakesSetting(settings) {
  if (FAKES_OPTIONS.includes(settings?.fakes)) return settings.fakes;
  if (typeof settings?.decoys === "boolean") return settings.decoys ? "some" : "none";
  return DEFAULT_SETTINGS.fakes;
}

/**
 * This draw's fake-outs: a random number of random kinds, at random moments
 * between 0.7s in and 0.6s before green, never overlapping.
 */
function drawFakes(level, now, goAt, rand) {
  const [min, max] = FAKE_COUNTS[level] ?? FAKE_COUNTS.some;
  const count = min + Math.floor(rand() * (max - min + 1));
  const from = now + 700;
  const until = goAt - 600;
  const fakes = [];
  for (let tries = 0; fakes.length < count && tries < count * 6; tries++) {
    const kind = FAKE_KINDS[Math.floor(rand() * FAKE_KINDS.length)];
    const length = FAKES[kind];
    const at = Math.round(from + rand() * (until - length - from));
    if (at < from || at + length > until) continue;
    const clear = fakes.every((f) => at + length + FAKE_GAP_MS <= f.at || f.at + FAKES[f.kind] + FAKE_GAP_MS <= at);
    if (clear) fakes.push({ at, kind });
  }
  return fakes.sort((x, y) => x.at - y.at);
}

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function randomOf(action) {
  return typeof action.random === "number" && action.random >= 0 && action.random < 1 ? action.random : 0;
}

export const selectPlayer = (state, id) => state.players.find((p) => p.id === id) ?? null;

/** Players by score (then fastest reaction), best first. */
export function selectStandings(state) {
  return state.players
    .map((p, i) => ({ p, i }))
    .sort((x, y) => y.p.score - x.p.score || (x.p.best ?? Infinity) - (y.p.best ?? Infinity) || x.i - y.i)
    .map(({ p }) => p);
}

function awardPoint(state, winnerId, reactionMs) {
  const players = state.players.map((p) =>
    p.id === winnerId
      ? { ...p, score: p.score + 1, best: reactionMs != null && (p.best == null || reactionMs < p.best) ? reactionMs : p.best }
      : p,
  );
  const winner = players.find((p) => p.id === winnerId);
  const duel = { ...state.duel, status: DUEL.POINT, point: { winnerId, reactionMs } };
  const draws = state.draws + 1;
  if (winner.score >= state.settings.target) {
    return { ...state, players, duel, draws, phase: PHASES.FINISHED, winnerId, lastEvent: makeEvent(state, { type: "won", winnerId }) };
  }
  return { ...state, players, duel, draws, lastEvent: makeEvent(state, { type: "point", winnerId }) };
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const players = (action.players ?? []).slice(0, MAX_PLAYERS).map((draft, index) => ({
        id: String(draft.id),
        name: draft.name?.trim() || defaultPlayerName(index),
        color: playerColor(index),
        score: 0,
        best: null,
      }));
      if (players.length < MIN_PLAYERS) return state;
      const settings = {
        target: TARGET_OPTIONS.includes(action.settings?.target) ? action.settings.target : DEFAULT_SETTINGS.target,
        fakes: fakesSetting(action.settings),
      };
      return { ...state, phase: PHASES.PLAY, players, settings, draws: 0, duel: freshDuel(), winnerId: null, lastEvent: makeEvent(state, { type: "start" }) };
    }

    case ACTIONS.ARM: {
      // From ready, or straight on from the last point.
      if (state.phase !== PHASES.PLAY || state.duel.status === DUEL.ARMED) return state;
      const rand = createRandom(randomOf(action));
      // "Lots" of fakes gets longer waits so there's room for them.
      const [lo, hi] = state.settings.fakes === "lots" ? [MIN_WAIT_MS + 1000, MAX_WAIT_MS + 2000] : [MIN_WAIT_MS, MAX_WAIT_MS];
      const wait = lo + (hi - lo) * rand();
      const goAt = action.now + Math.round(wait);
      const decoys = drawFakes(state.settings.fakes, action.now, goAt, rand);
      return { ...state, duel: { status: DUEL.ARMED, goAt, decoys, fouls: [], point: null }, lastEvent: makeEvent(state, { type: "armed" }) };
    }

    case ACTIONS.CANCEL: {
      // The tab was hidden mid-wait: call the draw off, nobody scores.
      if (state.phase !== PHASES.PLAY || state.duel.status !== DUEL.ARMED) return state;
      return { ...state, duel: freshDuel() };
    }

    case ACTIONS.TAP: {
      if (state.phase !== PHASES.PLAY || state.duel.status !== DUEL.ARMED) return state;
      const id = action.playerId;
      if (!selectPlayer(state, id) || state.duel.fouls.includes(id)) return state;

      if (action.now < state.duel.goAt + FALSE_START_MS) {
        // Jumped early: out of this draw. Last one still waiting takes the point.
        const fouls = [...state.duel.fouls, id];
        const waiting = state.players.filter((p) => !fouls.includes(p.id));
        const fouled = { ...state, duel: { ...state.duel, fouls }, lastEvent: makeEvent(state, { type: "foul", playerId: id }) };
        return waiting.length === 1 ? awardPoint(fouled, waiting[0].id, null) : fouled;
      }
      return awardPoint(state, id, action.now - state.duel.goAt);
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.PLAY) return state;
      const [first, second] = selectStandings(state);
      const winnerId = first && first.score > 0 && first.score !== second?.score ? first.id : null;
      return { ...state, phase: PHASES.FINISHED, winnerId, duel: freshDuel(), lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), players: state.players.map((p) => ({ ...p, score: 0, best: null })), settings: state.settings };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

/** On load: a wait that was running comes back as ready (nobody scores). */
export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved };
  state.settings = { target: saved.settings?.target ?? DEFAULT_SETTINGS.target, fakes: fakesSetting(saved.settings) };
  if (state.duel?.status === DUEL.ARMED) state.duel = freshDuel();
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.players) || !state.duel || !Array.isArray(state.duel.fouls)) return false;
  if (state.phase === PHASES.PLAY && (state.players.length < MIN_PLAYERS || state.players.length > MAX_PLAYERS)) return false;
  return true;
}

/**
 * Quick Draw — pure game engine. A reaction-time knockout on one phone.
 *
 * Two players face each other over the phone, one half of the screen each.
 * After a random wait the screen turns green; the first tap wins the point.
 * Tapping before green (including on a yellow fake-out) is a foul: the point
 * goes to the other player. First to a majority of `bestOf` wins the match.
 *
 * Players are drawn into a knockout. With an odd number left, one player gets
 * a bye into the next round. Last one standing is the champion.
 *
 *   setup ──START_GAME──▶ match: ready ──ARM──▶ armed ──TAP──▶ point ──ARM──▶ armed …
 *                                   ▲                              │ (match won)
 *                                   └─────── NEXT_MATCH ◀── matchOver ──▶ … finished
 *
 * Randomness and time come in on actions (`random`, `now`), never from inside.
 */

import { shuffle, createRandom } from "../core/shuffle";

export const MAX_PLAYERS = 8;
export const PLAYER_COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

export const BEST_OF_OPTIONS = [1, 3, 5];
export const DEFAULT_SETTINGS = Object.freeze({ bestOf: 3, decoys: true });
/** The wait before green, in ms. */
export const MIN_WAIT_MS = 1500;
export const MAX_WAIT_MS = 6000;
/** A fake-out flash lasts this long. */
export const DECOY_MS = 380;

export const PHASES = Object.freeze({ SETUP: "setup", MATCH: "match", MATCH_OVER: "matchOver", FINISHED: "finished" });
export const DUEL = Object.freeze({ READY: "ready", ARMED: "armed", POINT: "point" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  ARM: "ARM",
  TAP: "TAP",
  CANCEL: "CANCEL",
  NEXT_MATCH: "NEXT_MATCH",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, best }`: best is the fastest winning reaction in ms (or null). */
    players: [],
    settings: { ...DEFAULT_SETTINGS },
    round: 0,
    /** This round's matches: `{ a, b, winsA, winsB, winnerId }`. */
    matches: [],
    byeId: null,
    matchIndex: 0,
    /** `{ status, goAt, decoys: [ms timestamps], point: { winnerId, foulId, reactionMs } | null }` */
    duel: freshDuel(),
    /** Every finished match, oldest first: `{ round, a, b, winsA, winsB, winnerId }`. */
    results: [],
    championId: null,
    lastEvent: null,
  };
}

function freshDuel() {
  return { status: DUEL.READY, goAt: null, decoys: [], point: null };
}

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function randomOf(action) {
  return typeof action.random === "number" && action.random >= 0 && action.random < 1 ? action.random : 0;
}

export const winsNeeded = (settings) => Math.floor(settings.bestOf / 2) + 1;

/** Pair up `ids` (shuffled with `random`); an odd one out gets a bye. */
function buildRound(state, ids, round, random) {
  const order = shuffle(ids, random);
  const byeId = order.length % 2 ? order.pop() : null;
  const matches = [];
  for (let i = 0; i < order.length; i += 2) matches.push({ a: order[i], b: order[i + 1], winsA: 0, winsB: 0, winnerId: null });
  return {
    ...state,
    phase: PHASES.MATCH,
    round,
    matches,
    byeId,
    matchIndex: 0,
    duel: freshDuel(),
    lastEvent: makeEvent(state, { type: "match" }),
  };
}

export const selectMatch = (state) => state.matches[state.matchIndex] ?? null;
export const selectPlayer = (state, id) => state.players.find((p) => p.id === id) ?? null;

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
        best: null,
      }));
      if (players.length < 2) return state;
      const settings = {
        bestOf: BEST_OF_OPTIONS.includes(action.settings?.bestOf) ? action.settings.bestOf : DEFAULT_SETTINGS.bestOf,
        decoys: action.settings?.decoys ?? DEFAULT_SETTINGS.decoys,
      };
      return buildRound({ ...state, players, settings, results: [], championId: null }, players.map((p) => p.id), 1, randomOf(action));
    }

    case ACTIONS.ARM: {
      // From ready, or straight on from the last point.
      if (state.phase !== PHASES.MATCH || state.duel.status === DUEL.ARMED) return state;
      const rand = createRandom(randomOf(action));
      const wait = MIN_WAIT_MS + (MAX_WAIT_MS - MIN_WAIT_MS) * rand();
      const goAt = action.now + Math.round(wait);
      // Up to two fake-outs, each well clear of green and of each other.
      const decoys = [];
      if (state.settings.decoys) {
        const count = Math.floor(rand() * 3);
        for (let i = 0; i < count; i++) {
          const at = action.now + 700 + rand() * Math.max(0, wait - 700 - DECOY_MS - 600);
          if (decoys.every((d) => Math.abs(d - at) > DECOY_MS * 2.5)) decoys.push(Math.round(at));
        }
        decoys.sort((x, y) => x - y);
      }
      return { ...state, duel: { status: DUEL.ARMED, goAt, decoys, point: null }, lastEvent: makeEvent(state, { type: "armed" }) };
    }

    case ACTIONS.CANCEL: {
      // The tab was hidden mid-wait: call it off, nobody scores.
      if (state.phase !== PHASES.MATCH || state.duel.status !== DUEL.ARMED) return state;
      return { ...state, duel: freshDuel() };
    }

    case ACTIONS.TAP: {
      if (state.phase !== PHASES.MATCH || state.duel.status !== DUEL.ARMED) return state;
      const match = selectMatch(state);
      if (!match || (action.playerId !== match.a && action.playerId !== match.b)) return state;
      const tapper = action.playerId;
      const other = tapper === match.a ? match.b : match.a;
      const early = action.now < state.duel.goAt;
      const winnerId = early ? other : tapper;
      const reactionMs = early ? null : action.now - state.duel.goAt;
      const point = { winnerId, foulId: early ? tapper : null, reactionMs };

      const updated = {
        ...match,
        winsA: match.winsA + (winnerId === match.a ? 1 : 0),
        winsB: match.winsB + (winnerId === match.b ? 1 : 0),
      };
      const players =
        reactionMs == null
          ? state.players
          : state.players.map((p) => (p.id === tapper && (p.best == null || reactionMs < p.best) ? { ...p, best: reactionMs } : p));
      const need = winsNeeded(state.settings);
      const decided = updated.winsA >= need ? match.a : updated.winsB >= need ? match.b : null;
      const matches = state.matches.map((m, i) => (i === state.matchIndex ? { ...updated, winnerId: decided } : m));
      const duel = { ...state.duel, status: DUEL.POINT, point };

      if (!decided) {
        return { ...state, players, matches, duel, lastEvent: makeEvent(state, { type: early ? "foul" : "point", winnerId }) };
      }
      return {
        ...state,
        players,
        matches,
        duel,
        phase: PHASES.MATCH_OVER,
        results: [...state.results, { round: state.round, ...updated, winnerId: decided }],
        lastEvent: makeEvent(state, { type: "matchWon", winnerId: decided, foul: early }),
      };
    }

    case ACTIONS.NEXT_MATCH: {
      if (state.phase !== PHASES.MATCH_OVER) return state;
      if (state.matchIndex + 1 < state.matches.length) {
        return { ...state, phase: PHASES.MATCH, matchIndex: state.matchIndex + 1, duel: freshDuel(), lastEvent: makeEvent(state, { type: "match" }) };
      }
      const through = [...state.matches.map((m) => m.winnerId), ...(state.byeId ? [state.byeId] : [])];
      if (through.length <= 1) return { ...state, phase: PHASES.FINISHED, championId: through[0] ?? null, lastEvent: null };
      return buildRound(state, through, state.round + 1, randomOf(action));
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.MATCH && state.phase !== PHASES.MATCH_OVER) return state;
      return { ...state, phase: PHASES.FINISHED, championId: null, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), players: state.players.map((p) => ({ ...p, best: null })), settings: state.settings };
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
  if (state.duel?.status === DUEL.ARMED) state.duel = freshDuel();
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.players) || !Array.isArray(state.matches) || !Array.isArray(state.results)) return false;
  if ((state.phase === PHASES.MATCH || state.phase === PHASES.MATCH_OVER) && !selectMatch(state)) return false;
  return true;
}

/** Players still in: winners so far this round, the bye, and anyone yet to play. */
export function selectStillIn(state) {
  const out = new Set(state.results.map((r) => (r.winnerId === r.a ? r.b : r.a)));
  return state.players.filter((p) => !out.has(p.id));
}

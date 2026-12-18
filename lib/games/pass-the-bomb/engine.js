/**
 * Pass the Bomb — pure game engine. One phone is the bomb.
 *
 * Each round shows a challenge ("Something in a kitchen"). The player holding
 * the phone says an answer out loud, taps Pass and hands it on; the next player
 * answers, passes, and so on. A hidden fuse, somewhere between the round's
 * shortest and longest, runs out at a moment nobody knows. Whoever is holding the
 * phone when it goes off loses a life, and starts the next round. Out of lives,
 * out of the game; the last player standing wins.
 *
 * Fuses get shorter each round (FUSE_SHRINK), down to a floor, so late rounds are
 * frantic. The fuse length, the challenge and the time all come in on actions
 * (`random`, `now`), never from inside the reducer.
 *
 *   setup ──START_GAME──▶ armed ──LIGHT──▶ ticking ──(fuse out: EXPLODE)──▶ boom ──LOSER──▶ armed … ▶ finished
 *                                           │  ▲
 *                                      PAUSE│  │RESUME
 *                                           ▼  │
 *                                          paused
 */

import { PACKS, PACK_KEYS, DEFAULT_PACKS, challengeIds, challengeText } from "./challenges";

export const MAX_PLAYERS = 12;
export const PLAYER_COLORS = [
  "#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899",
  "#06b6d4", "#f97316", "#84cc16", "#6366f1", "#14b8a6", "#a16207",
];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

export const LIVES_OPTIONS = [1, 2, 3, 5];
/** Fuse ranges in seconds, for the first round. */
export const FUSES = Object.freeze({
  short: { label: "Short", min: 8, max: 22 },
  normal: { label: "Normal", min: 12, max: 35 },
  long: { label: "Long", min: 20, max: 50 },
});
/** Each round's fuse range is this much of the last one's… */
const FUSE_SHRINK = 0.92;
/** …but never below this many seconds. */
const FUSE_FLOOR = { min: 5, max: 12 };
const EXPLODE_GRACE_MS = 150;

export const DEFAULT_SETTINGS = Object.freeze({ lives: 3, fuse: "normal", packs: DEFAULT_PACKS, sound: true });

export const PHASES = Object.freeze({
  SETUP: "setup",
  ARMED: "armed",
  TICKING: "ticking",
  PAUSED: "paused",
  BOOM: "boom",
  FINISHED: "finished",
});

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  LIGHT: "LIGHT",
  PASS: "PASS",
  PAUSE: "PAUSE",
  RESUME: "RESUME",
  EXPLODE: "EXPLODE",
  LOSER: "LOSER",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, lives, outRound }` (`outRound`: the round they went out in, or null). */
    players: [],
    settings: { ...DEFAULT_SETTINGS },
    round: 0,
    /** Index of the player who starts this round (the last round's loser, while they're still in). */
    starterIndex: 0,
    challengeId: null,
    usedChallengeIds: [],
    /** Passes this round. */
    passes: 0,
    /** The hidden fuse: when it goes off (while ticking), or how long is left (while paused). */
    fuse: { explodesAt: null, remainingMs: 0, totalMs: 0 },
    /** `{ round, playerId, passes }` for every bang, newest last. */
    history: [],
    winnerId: null,
    lastEvent: null,
  };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function randomOf(value) {
  return typeof value === "number" && value >= 0 && value < 1 ? value : 0;
}

function cleanSettings(settings) {
  const s = settings ?? {};
  const packs = Array.isArray(s.packs) ? PACK_KEYS.filter((key) => s.packs.includes(key)) : DEFAULT_SETTINGS.packs;
  return {
    lives: LIVES_OPTIONS.includes(s.lives) ? s.lives : DEFAULT_SETTINGS.lives,
    fuse: FUSES[s.fuse] ? s.fuse : DEFAULT_SETTINGS.fuse,
    packs: packs.length ? packs : ["everyday"],
    sound: typeof s.sound === "boolean" ? s.sound : DEFAULT_SETTINGS.sound,
  };
}

export const isAlive = (player) => player.lives > 0;
export const alivePlayers = (state) => state.players.filter(isAlive);

/** The fuse range (seconds) for a round: the setting, shrinking each round to a floor. */
export function fuseRange(settings, round) {
  const base = FUSES[settings.fuse] ?? FUSES.normal;
  const k = FUSE_SHRINK ** Math.max(0, round - 1);
  return { min: Math.max(FUSE_FLOOR.min, base.min * k), max: Math.max(FUSE_FLOOR.max, base.max * k) };
}

/**
 * A fresh challenge: pick a pack first (so the letter pack's many combinations
 * don't crowd out the rest), then an unused challenge in it. Starts over when a
 * pack runs out.
 */
function drawChallenge(state, random) {
  const packs = PACKS.filter((p) => state.settings.packs.includes(p.key));
  const pack = packs[Math.floor(random * packs.length)] ?? PACKS[0];
  const all = challengeIds([pack.key]);
  let left = all.filter((id) => !state.usedChallengeIds.includes(id) && id !== state.challengeId);
  let used = state.usedChallengeIds;
  if (left.length === 0) {
    used = used.filter((id) => !all.includes(id));
    left = all.filter((id) => id !== state.challengeId);
  }
  const second = (random * 7919) % 1;
  const id = left[Math.floor(second * left.length)] ?? all[0];
  return { challengeId: id, usedChallengeIds: [...used, id] };
}

/** The next player still in, after `index`. */
function nextAlive(players, index) {
  for (let step = 1; step <= players.length; step++) {
    const i = (index + step) % players.length;
    if (isAlive(players[i])) return i;
  }
  return index;
}

function arm(state, { round, starterIndex, random }) {
  return {
    ...state,
    phase: PHASES.ARMED,
    round,
    starterIndex,
    passes: 0,
    fuse: { explodesAt: null, remainingMs: 0, totalMs: 0 },
    ...drawChallenge(state, random),
    lastEvent: makeEvent(state, { type: "armed" }),
  };
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const settings = cleanSettings(action.settings);
      const players = (action.players ?? []).slice(0, MAX_PLAYERS).map((draft, index) => ({
        id: String(draft.id),
        name: draft.name?.trim() || defaultPlayerName(index),
        color: playerColor(index),
        lives: settings.lives,
        outRound: null,
      }));
      if (players.length < 2) return state;
      return arm({ ...state, settings, players, history: [], winnerId: null }, { round: 1, starterIndex: 0, random: randomOf(action.random) });
    }

    case ACTIONS.LIGHT: {
      if (state.phase !== PHASES.ARMED) return state;
      const { min, max } = fuseRange(state.settings, state.round);
      const totalMs = Math.round((min + (max - min) * randomOf(action.random)) * 1000);
      return {
        ...state,
        phase: PHASES.TICKING,
        fuse: { explodesAt: action.now + totalMs, remainingMs: totalMs, totalMs },
        lastEvent: makeEvent(state, { type: "lit" }),
      };
    }

    case ACTIONS.PASS: {
      if (state.phase !== PHASES.TICKING) return state;
      return { ...state, passes: state.passes + 1, lastEvent: makeEvent(state, { type: "pass" }) };
    }

    case ACTIONS.PAUSE: {
      if (state.phase !== PHASES.TICKING) return state;
      return {
        ...state,
        phase: PHASES.PAUSED,
        fuse: { ...state.fuse, explodesAt: null, remainingMs: Math.max(0, state.fuse.explodesAt - action.now) },
      };
    }

    case ACTIONS.RESUME: {
      if (state.phase !== PHASES.PAUSED) return state;
      return { ...state, phase: PHASES.TICKING, fuse: { ...state.fuse, explodesAt: action.now + state.fuse.remainingMs } };
    }

    case ACTIONS.EXPLODE: {
      if (state.phase !== PHASES.TICKING || action.now < state.fuse.explodesAt - EXPLODE_GRACE_MS) return state;
      return { ...state, phase: PHASES.BOOM, fuse: { ...state.fuse, explodesAt: null, remainingMs: 0 }, lastEvent: makeEvent(state, { type: "boom" }) };
    }

    case ACTIONS.LOSER: {
      if (state.phase !== PHASES.BOOM) return state;
      const index = state.players.findIndex((p) => p.id === action.playerId && isAlive(p));
      if (index < 0) return state;
      const players = state.players.map((p, i) =>
        i === index ? { ...p, lives: p.lives - 1, outRound: p.lives - 1 === 0 ? state.round : null } : p,
      );
      const history = [...state.history, { round: state.round, playerId: action.playerId, passes: state.passes }];
      const alive = players.filter(isAlive);
      if (alive.length <= 1) {
        return { ...state, players, history, phase: PHASES.FINISHED, winnerId: alive[0]?.id ?? null, lastEvent: makeEvent(state, { type: "winner" }) };
      }
      // The loser starts the next round; if they're out, the next player still in does.
      const starterIndex = isAlive(players[index]) ? index : nextAlive(players, index);
      return arm({ ...state, players, history }, { round: state.round + 1, starterIndex, random: randomOf(action.random) });
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      // Most lives left wins; a tie has no single winner.
      const best = Math.max(...state.players.map((p) => p.lives));
      const leaders = state.players.filter((p) => p.lives === best);
      return { ...state, phase: PHASES.FINISHED, winnerId: leaders.length === 1 ? leaders[0].id : null, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        players: state.players.map((p) => ({ ...p, lives: state.settings.lives, outRound: null })),
        settings: state.settings,
        usedChallengeIds: state.usedChallengeIds,
      };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

/** On load: a fuse that was burning when the page closed comes back paused. */
export function migrateState(saved, { now } = {}) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved, settings: cleanSettings(saved.settings) };
  if (state.phase === PHASES.TICKING) {
    state.phase = PHASES.PAUSED;
    state.fuse = { ...state.fuse, explodesAt: null, remainingMs: Math.max(0, (state.fuse?.explodesAt ?? 0) - (now ?? 0)) };
  }
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.players) || !Array.isArray(state.usedChallengeIds) || !Array.isArray(state.history)) return false;
  if (state.phase !== PHASES.SETUP && state.phase !== PHASES.FINISHED) {
    if (state.players.length < 2 || !challengeText(state.challengeId) || !state.players[state.starterIndex]) return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Selectors                                                            */
/* ------------------------------------------------------------------ */

export function selectChallenge(state) {
  return challengeText(state.challengeId);
}

export function selectStarter(state) {
  return state.players[state.starterIndex] ?? null;
}

export function selectPlayer(state, id) {
  return state.players.find((p) => p.id === id) ?? null;
}

/** Fraction of the fuse burnt at `now` (0–1), for the ticking tempo. */
export function burnt(state, now) {
  if (!state.fuse.totalMs) return 0;
  const left = state.phase === PHASES.TICKING ? Math.max(0, state.fuse.explodesAt - now) : state.fuse.remainingMs;
  return Math.min(1, Math.max(0, 1 - left / state.fuse.totalMs));
}

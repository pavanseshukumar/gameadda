/**
 * Finger Tangle — pure game engine. A one-phone finger game for 2–5 players.
 *
 * The phone lies flat. A dot appears for one player, who has to put a finger on
 * it before its ring runs out, and keep it there. Players take turns adding
 * fingers until everyone has `fingers` down. Then the phone starts asking people
 * to move: a new dot appears, and that player has to shift one of their fingers
 * onto it in time. Lift a finger when you weren't asked to, or miss a dot, and
 * you're out (all your fingers come off). Each move gives a little less time.
 * Last player with fingers on the glass wins.
 *
 *   setup ──START_GAME──▶ ready ──BEGIN──▶ play: task ──HOLD──▶ next task … (LIFT / TIMEOUT → out) ▶ finished
 *
 * Dot positions are fractions of the play area (0–1); the client maps touches
 * to dots and reports HOLD and LIFT. Randomness and time come in on actions.
 */

import { createRandom } from "../core/shuffle";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 5;
export const PLAYER_COLORS = ["#ef4444", "#3b82f6", "#eab308", "#22c55e", "#a855f7"];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

export const FINGER_OPTIONS = [1, 2, 3];
export const DEFAULT_SETTINGS = Object.freeze({ fingers: 2 });

/** A pause before each dot shows, so the last one can settle (ms). */
export const BREATHER_MS = 700;
/** Time to put a finger on a new dot while building up (ms). */
export const PLACE_MS = 4000;
/** Time to move a finger: starts here and drops by MOVE_STEP_MS per move, to MOVE_MIN_MS. */
export const MOVE_START_MS = 3200;
export const MOVE_STEP_MS = 120;
export const MOVE_MIN_MS = 1400;
/** How far apart dots sit, as a share of the play area's short side. */
const MIN_GAP = 0.27;
/** Keep dots this far in from the edges (share of each side). */
const MARGIN = 0.1;

export const PHASES = Object.freeze({ SETUP: "setup", READY: "ready", PLAY: "play", FINISHED: "finished" });
export const TASKS = Object.freeze({ PLACE: "place", MOVE: "move" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  BEGIN: "BEGIN",
  HOLD: "HOLD",
  LIFT: "LIFT",
  TIMEOUT: "TIMEOUT",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, out, outAt, moves }`: outAt is the task count when they went out. */
    players: [],
    settings: { ...DEFAULT_SETTINGS },
    /** The aspect of the play area (width / height), so dots can be spaced evenly. */
    aspect: 0.5,
    /** `{ id, playerId, x, y, held }` */
    dots: [],
    /** The current ask: `{ type, playerId, dotId, fromDotId, showAt, deadline }`. */
    task: null,
    /** Tasks handed out so far (drives the shrinking move time). */
    tasks: 0,
    nextDotId: 1,
    /** `{ playerId, reason: "lift" | "slow" }` for the last player out. */
    lastOut: null,
    winnerId: null,
    lastEvent: null,
  };
}

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function randomOf(action) {
  return typeof action.random === "number" && action.random >= 0 && action.random < 1 ? action.random : 0;
}

export const selectPlayer = (state, id) => state.players.find((p) => p.id === id) ?? null;
export const alivePlayers = (state) => state.players.filter((p) => !p.out);
export const heldDots = (state, playerId) => state.dots.filter((d) => d.playerId === playerId && d.held);

/** How long the next move gets. */
export function moveWindow(moves) {
  return Math.max(MOVE_MIN_MS, MOVE_START_MS - MOVE_STEP_MS * moves);
}

/** Players by how long they lasted, best first. */
export function selectStandings(state) {
  return state.players
    .map((p, i) => ({ p, i }))
    .sort((x, y) => (x.p.out ? 1 : 0) - (y.p.out ? 1 : 0) || (y.p.outAt ?? 0) - (x.p.outAt ?? 0) || x.i - y.i)
    .map(({ p }) => p);
}

/** A free spot, well clear of the other dots (falls back to the roomiest of a few tries). */
function freeSpot(dots, aspect, rand) {
  // Work in a box whose short side is 1, so gaps are even both ways.
  const w = aspect >= 1 ? aspect : 1;
  const h = aspect >= 1 ? 1 : 1 / aspect;
  let best = null;
  for (let i = 0; i < 200; i++) {
    // Keep dots clear of the edges, the banner at the top and the × at the bottom.
    const x = MARGIN * 1.3 + rand() * (1 - 2.6 * MARGIN);
    const y = MARGIN * 1.7 + rand() * (1 - 2.9 * MARGIN);
    const gap = Math.min(Infinity, ...dots.map((d) => Math.hypot((d.x - x) * w, (d.y - y) * h)));
    if (gap >= MIN_GAP) return { x, y };
    if (!best || gap > best.gap) best = { x, y, gap };
  }
  return { x: best.x, y: best.y };
}

/** Hand out the next ask: a new finger for whoever is short, else a move for someone at random. */
function nextTask(state, now, random) {
  const rand = createRandom(random);
  const alive = alivePlayers(state);
  const want = state.settings.fingers;
  // Build-up goes round in seat order, starting after whoever placed last.
  const lastIndex = state.task ? state.players.findIndex((p) => p.id === state.task.playerId) : -1;
  const n = state.players.length;
  let placer = null;
  for (let step = 1; step <= n; step++) {
    const p = state.players[(lastIndex + step + n) % n];
    if (!p.out && heldDots(state, p.id).length < want) {
      placer = p;
      break;
    }
  }
  const spot = freeSpot(state.dots.filter((d) => d.held), state.aspect, rand);
  const dotId = state.nextDotId;
  const showAt = now + BREATHER_MS;
  const base = { ...state, nextDotId: dotId + 1, tasks: state.tasks + 1 };
  if (placer) {
    return {
      ...base,
      dots: [...state.dots, { id: dotId, playerId: placer.id, ...spot, held: false }],
      task: { type: TASKS.PLACE, playerId: placer.id, dotId, fromDotId: null, showAt, deadline: showAt + PLACE_MS },
    };
  }
  const mover = alive[Math.floor(rand() * alive.length)];
  const mine = heldDots(state, mover.id);
  const from = mine[Math.floor(rand() * mine.length)];
  return {
    ...base,
    dots: [...state.dots, { id: dotId, playerId: mover.id, ...spot, held: false }],
    task: { type: TASKS.MOVE, playerId: mover.id, dotId, fromDotId: from.id, showAt, deadline: showAt + moveWindow(mover.moves) },
  };
}

/** Knock a player out: their fingers come off, and the game goes on (or ends). */
function knockOut(state, playerId, reason, action) {
  const players = state.players.map((p) => (p.id === playerId ? { ...p, out: true, outAt: state.tasks } : p));
  const dots = state.dots.filter((d) => d.playerId !== playerId && (d.held || d.id === state.task?.dotId));
  let next = { ...state, players, dots, lastOut: { playerId, reason } };
  const alive = alivePlayers(next);
  if (alive.length <= 1) {
    return { ...next, phase: PHASES.FINISHED, task: null, winnerId: alive[0]?.id ?? null, lastEvent: makeEvent(state, { type: "finished" }) };
  }
  // If the out player had the current ask, or the ask's dot went with them, move on.
  if (!next.task || next.task.playerId === playerId) {
    next = { ...next, dots: next.dots.filter((d) => d.held) };
    next = nextTask(next, action.now, randomOf(action));
  }
  return { ...next, lastEvent: makeEvent(state, { type: "out", playerId, reason }) };
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const fingers = FINGER_OPTIONS.includes(action.settings?.fingers) ? action.settings.fingers : DEFAULT_SETTINGS.fingers;
      const players = (action.players ?? []).slice(0, MAX_PLAYERS).map((draft, index) => ({
        id: String(draft.id),
        name: draft.name?.trim() || defaultPlayerName(index),
        color: playerColor(index),
        out: false,
        outAt: null,
        moves: 0,
      }));
      if (players.length < MIN_PLAYERS) return state;
      return { ...createInitialState(), phase: PHASES.READY, players, settings: { fingers }, lastEvent: makeEvent(state, { type: "start" }) };
    }

    case ACTIONS.BEGIN: {
      if (state.phase !== PHASES.READY) return state;
      const aspect = action.aspect > 0 && Number.isFinite(action.aspect) ? action.aspect : 0.5;
      const fresh = {
        ...state,
        phase: PHASES.PLAY,
        aspect,
        dots: [],
        task: null,
        tasks: 0,
        nextDotId: 1,
        lastOut: null,
        players: state.players.map((p) => ({ ...p, out: false, outAt: null, moves: 0 })),
      };
      return { ...nextTask(fresh, action.now, randomOf(action)), lastEvent: makeEvent(state, { type: "begin" }) };
    }

    case ACTIONS.HOLD: {
      // A finger went down on the dot that's being asked for.
      const { task } = state;
      if (state.phase !== PHASES.PLAY || !task || action.dotId !== task.dotId) return state;
      if (action.now < task.showAt || action.now > task.deadline) return state;
      let dots = state.dots.map((d) => (d.id === task.dotId ? { ...d, held: true } : d));
      // A move: the old spot is let go (whether or not that finger has lifted yet).
      if (task.type === TASKS.MOVE) dots = dots.filter((d) => d.id !== task.fromDotId);
      const players = task.type === TASKS.MOVE ? state.players.map((p) => (p.id === task.playerId ? { ...p, moves: p.moves + 1 } : p)) : state.players;
      const next = nextTask({ ...state, dots, players }, action.now, randomOf(action));
      return { ...next, lastEvent: makeEvent(state, { type: "held", playerId: task.playerId }) };
    }

    case ACTIONS.LIFT: {
      // A finger came off a held dot.
      if (state.phase !== PHASES.PLAY) return state;
      const dot = state.dots.find((d) => d.id === action.dotId && d.held);
      if (!dot) return state;
      const { task } = state;
      // Lifting the finger you were told to move is fine.
      if (task?.type === TASKS.MOVE && dot.id === task.fromDotId) {
        return { ...state, dots: state.dots.map((d) => (d.id === dot.id ? { ...d, held: false, lifted: true } : d)) };
      }
      return knockOut(state, dot.playerId, "lift", action);
    }

    case ACTIONS.TIMEOUT: {
      if (state.phase !== PHASES.PLAY || !state.task || action.now < state.task.deadline) return state;
      return knockOut({ ...state, dots: state.dots.filter((d) => d.id !== state.task.dotId) }, state.task.playerId, "slow", action);
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.PLAY && state.phase !== PHASES.READY) return state;
      const alive = alivePlayers(state);
      return { ...state, phase: PHASES.FINISHED, task: null, winnerId: alive.length === 1 ? alive[0].id : null, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        players: state.players.map((p) => ({ ...p, out: false, outAt: null, moves: 0 })),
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

/** Fingers can't survive a reload: a game in progress comes back to the start line. */
export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } };
  if (state.phase === PHASES.PLAY) {
    Object.assign(state, { phase: PHASES.READY, dots: [], task: null, tasks: 0 });
    state.players = state.players.map((p) => ({ ...p, out: false, outAt: null, moves: 0 }));
  }
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.players) || !Array.isArray(state.dots)) return false;
  if (state.phase !== PHASES.SETUP && state.players.length < MIN_PLAYERS) return false;
  return true;
}

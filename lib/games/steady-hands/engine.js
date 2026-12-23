/**
 * Steady Hands — pure game engine. A tilt-and-pass game for 2–8 players, one phone.
 *
 * A marble rolls on the screen as the phone tilts. Whoever holds the phone keeps
 * it level so the marble stays inside the circle. At a secret moment the phone
 * calls "Pass!" and the holder hands it to the next player, marble still rolling.
 * For the first HANDOFF_MS of a pass the marble is still the passer's problem;
 * after that it's the new holder's. Touch the edge and you lose a life (and the
 * marble resets); out of lives, out of the game. Every pass makes the circle
 * smaller and the marble livelier. Last player standing wins.
 *
 *   setup ──START_GAME──▶ ready ──GO──▶ live ──PASS──▶ live … ──FALL──▶ fallen ──NEXT──▶ ready … ▶ finished
 *
 * The physics runs on the client; the engine keeps who holds the phone, when the
 * next pass is due, and who's to blame. Randomness and time come in on actions.
 */

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 8;
export const PLAYER_COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

export const LIVES_OPTIONS = [1, 2, 3];
export const DEFAULT_SETTINGS = Object.freeze({ lives: 2, difficulty: "normal" });

/**
 * Per difficulty: how long each player holds before "Pass!" (random, ms), how big
 * the circle starts (share of the screen's short side) and how fast it shrinks
 * per pass, and how lively the marble is.
 */
export const DIFFICULTIES = Object.freeze({
  easy: { label: "Easy", holdMs: [5000, 8000], radius: 0.44, shrink: 0.025, minRadius: 0.24, gravity: 1400, ramp: 0.03 },
  normal: { label: "Normal", holdMs: [4000, 7000], radius: 0.42, shrink: 0.035, minRadius: 0.2, gravity: 1900, ramp: 0.045 },
  hard: { label: "Hard", holdMs: [3000, 6000], radius: 0.38, shrink: 0.045, minRadius: 0.16, gravity: 2500, ramp: 0.06 },
});
/** After "Pass!", the marble is still the passer's problem for this long. */
export const HANDOFF_MS = 2500;

export const PHASES = Object.freeze({ SETUP: "setup", READY: "ready", LIVE: "live", FALLEN: "fallen", FINISHED: "finished" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  GO: "GO",
  PASS: "PASS",
  FALL: "FALL",
  CANCEL: "CANCEL",
  NEXT: "NEXT",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, lives, passes, falls }`: passes is how many holds they got through. */
    players: [],
    settings: { ...DEFAULT_SETTINGS },
    /** Who's holding the phone (or about to, while ready). */
    holderId: null,
    /** During a hand-off: who passed it, and until when the marble is still theirs. */
    giverId: null,
    handoffUntil: null,
    /** When the next "Pass!" is due (while live). */
    passAt: null,
    /** Passes made this game: drives the shrinking circle. */
    passes: 0,
    /** `{ playerId, out, duringHandoff }` after a fall. */
    lastFall: null,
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
export const alivePlayers = (state) => state.players.filter((p) => p.lives > 0);

/** The next player still in, after `id`, going round the circle. */
export function nextAliveId(state, id) {
  const n = state.players.length;
  const from = state.players.findIndex((p) => p.id === id);
  for (let step = 1; step <= n; step++) {
    const p = state.players[(from + step) % n];
    if (p.lives > 0) return p.id;
  }
  return id;
}

/** Who the marble belongs to at `now`: the passer during a hand-off, else the holder. */
export function blameAt(state, now) {
  return state.giverId && state.handoffUntil != null && now < state.handoffUntil ? state.giverId : state.holderId;
}

/**
 * The circle and the marble for the current number of passes: radius as a share
 * of the screen's short side, and the marble's gravity in px/s² per unit of tilt.
 */
export function arenaFor(settings, passes) {
  const d = DIFFICULTIES[settings.difficulty] ?? DIFFICULTIES.normal;
  return {
    radius: Math.max(d.minRadius, d.radius - d.shrink * passes),
    gravity: d.gravity * (1 + d.ramp * passes),
  };
}

function holdFor(settings, random) {
  const [lo, hi] = (DIFFICULTIES[settings.difficulty] ?? DIFFICULTIES.normal).holdMs;
  return Math.round(lo + (hi - lo) * random);
}

/** Players by how long they lasted: still in first (by lives), then the order they went out. */
export function selectStandings(state) {
  return state.players
    .map((p, i) => ({ p, i }))
    .sort((x, y) => y.p.lives - x.p.lives || (y.p.outAt ?? Infinity) - (x.p.outAt ?? Infinity) || y.p.passes - x.p.passes || x.i - y.i)
    .map(({ p }) => p);
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const s = action.settings ?? {};
      const settings = {
        lives: LIVES_OPTIONS.includes(s.lives) ? s.lives : DEFAULT_SETTINGS.lives,
        difficulty: DIFFICULTIES[s.difficulty] ? s.difficulty : DEFAULT_SETTINGS.difficulty,
      };
      const players = (action.players ?? []).slice(0, MAX_PLAYERS).map((draft, index) => ({
        id: String(draft.id),
        name: draft.name?.trim() || defaultPlayerName(index),
        color: playerColor(index),
        lives: settings.lives,
        passes: 0,
        falls: 0,
        outAt: null,
      }));
      if (players.length < MIN_PLAYERS) return state;
      return {
        ...createInitialState(),
        phase: PHASES.READY,
        players,
        settings,
        holderId: players[0].id,
        lastEvent: makeEvent(state, { type: "start" }),
      };
    }

    case ACTIONS.GO: {
      if (state.phase !== PHASES.READY) return state;
      return {
        ...state,
        phase: PHASES.LIVE,
        giverId: null,
        handoffUntil: null,
        passAt: action.now + holdFor(state.settings, randomOf(action)),
        lastEvent: makeEvent(state, { type: "go" }),
      };
    }

    case ACTIONS.PASS: {
      // The client calls this once the pass is due.
      if (state.phase !== PHASES.LIVE || action.now < state.passAt) return state;
      const giverId = state.holderId;
      const holderId = nextAliveId(state, giverId);
      const handoffUntil = action.now + HANDOFF_MS;
      return {
        ...state,
        players: state.players.map((p) => (p.id === giverId ? { ...p, passes: p.passes + 1 } : p)),
        giverId,
        holderId,
        handoffUntil,
        passAt: handoffUntil + holdFor(state.settings, randomOf(action)),
        passes: state.passes + 1,
        lastEvent: makeEvent(state, { type: "pass", giverId, holderId }),
      };
    }

    case ACTIONS.FALL: {
      if (state.phase !== PHASES.LIVE) return state;
      const blamedId = blameAt(state, action.now);
      const duringHandoff = blamedId === state.giverId && blamedId !== state.holderId;
      const outAt = state.passes;
      const players = state.players.map((p) =>
        p.id === blamedId ? { ...p, lives: p.lives - 1, falls: p.falls + 1, outAt: p.lives - 1 <= 0 ? outAt : p.outAt } : p,
      );
      const blamed = players.find((p) => p.id === blamedId);
      const next = { ...state, players };
      const alive = alivePlayers(next);
      const lastFall = { playerId: blamedId, out: blamed.lives <= 0, duringHandoff };
      if (alive.length <= 1) {
        return {
          ...next,
          phase: PHASES.FINISHED,
          winnerId: alive[0]?.id ?? null,
          lastFall,
          giverId: null,
          handoffUntil: null,
          passAt: null,
          lastEvent: makeEvent(state, { type: "finished" }),
        };
      }
      // Whoever dropped it starts again, unless they're out: then the next player.
      const holderId = blamed.lives > 0 ? blamedId : nextAliveId(next, blamedId);
      return {
        ...next,
        phase: PHASES.FALLEN,
        holderId,
        giverId: null,
        handoffUntil: null,
        passAt: null,
        lastFall,
        lastEvent: makeEvent(state, { type: "fall", playerId: blamedId, out: lastFall.out }),
      };
    }

    case ACTIONS.CANCEL: {
      // Tab hidden, or no tilt sensor: stop without blame. The holder goes again.
      if (state.phase !== PHASES.LIVE) return state;
      return { ...state, phase: PHASES.READY, giverId: null, handoffUntil: null, passAt: null };
    }

    case ACTIONS.NEXT: {
      if (state.phase !== PHASES.FALLEN) return state;
      return { ...state, phase: PHASES.READY, lastFall: null };
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      const [first, second] = selectStandings(state);
      const winnerId = first && (first.lives !== second?.lives || first.passes !== second?.passes) ? first.id : null;
      return { ...state, phase: PHASES.FINISHED, winnerId, giverId: null, handoffUntil: null, passAt: null, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        players: state.players.map((p) => ({ ...p, lives: state.settings.lives, passes: 0, falls: 0, outAt: null })),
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

/** On load: a marble that was rolling comes back as ready (nobody's to blame). */
export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } };
  if (state.phase === PHASES.LIVE) Object.assign(state, { phase: PHASES.READY, giverId: null, handoffUntil: null, passAt: null });
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.players)) return false;
  if ((state.phase === PHASES.READY || state.phase === PHASES.LIVE) && !state.players.some((p) => p.id === state.holderId)) return false;
  return true;
}

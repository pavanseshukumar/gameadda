/**
 * Stop at 10 — pure game engine. A one-phone timing game for 1–8 players.
 *
 * Each round has a target time (10 seconds, or a different one each round) and
 * a twist that hides or messes with the clock. Players take turns: start the
 * hidden timer, tap when you think the target has passed. When everyone has
 * gone, the round is revealed: closest gets 3 points, then 2, then 1, and
 * anyone within BULLSEYE_MS gets a bonus. Most points after the last round wins.
 *
 *   setup ──START_GAME──▶ turn: ready ──START_TURN──▶ running ──STOP──▶ (next player) … ──▶ reveal ──NEXT_ROUND──▶ turn … ▶ finished
 *
 * Randomness and time come in on actions (`random`, `now`), never from inside.
 */

import { createRandom } from "../core/shuffle";

export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 8;
export const PLAYER_COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

export const ROUND_OPTIONS = [3, 5, 7];
/** "ten": always 10 seconds. "mixed": 10 first, then a different target each round. */
export const TARGET_MODES = ["ten", "mixed"];
export const MIXED_TARGETS_S = [5, 7, 8, 10, 12, 15];
export const DEFAULT_SETTINGS = Object.freeze({ rounds: 5, targets: "ten", twists: true });

/** Points for the closest three each round, and the bonus for a bullseye. */
export const PLACE_POINTS = [3, 2, 1];
export const BULLSEYE_MS = 50;
export const BULLSEYE_POINTS = 2;
/** How long the clock shows at the start of a turn, for twists that show it at all. */
export const PEEK_MS = 3000;

/**
 * The twists. Round 1 is always "peek"; with twists off, every round is.
 *   peek   the clock shows for the first 3 seconds, then vanishes
 *   blind  no clock at all
 *   dark   the whole screen goes black
 *   tick   no clock, and a ticking that's deliberately off the beat
 *   liar   the clock shows for 3 seconds, but runs too fast or too slow
 */
export const TWISTS = Object.freeze({
  peek: { label: "Peek", note: "The clock shows for the first 3 seconds, then disappears." },
  blind: { label: "Blind", note: "No clock at all. Count in your head." },
  dark: { label: "Lights out", note: "The screen goes black. Tap anywhere to stop." },
  tick: { label: "Off-beat", note: "No clock, and a ticking that isn’t quite seconds. Don’t count along!" },
  liar: { label: "Liar clock", note: "The clock shows for 3 seconds, but it’s running too fast or too slow." },
});
const TWIST_KINDS = Object.keys(TWISTS);
/** How wrong the liar clock is: one of these, the same for everyone in the round. */
const LIAR_SPEEDS = [0.75, 0.85, 1.2, 1.35];

export const PHASES = Object.freeze({ SETUP: "setup", TURN: "turn", REVEAL: "reveal", FINISHED: "finished" });
export const TURN = Object.freeze({ READY: "ready", RUNNING: "running" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  START_TURN: "START_TURN",
  STOP: "STOP",
  CANCEL: "CANCEL",
  NEXT_ROUND: "NEXT_ROUND",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, score, bullseyes, totalErrorMs, turns }` */
    players: [],
    settings: { ...DEFAULT_SETTINGS },
    /** 1-based; 0 before the game starts. */
    round: 0,
    /**
     * This round: `{ targetMs, twist, speed, seed }`. `speed` is the liar clock's
     * rate (1 otherwise); `seed` drives the off-beat ticking so everyone hears the same.
     */
    current: null,
    /** Whose turn it is, as an index into players. */
    turnIndex: 0,
    turn: { status: TURN.READY, startedAt: null },
    /** This round's stops so far: `{ playerId, elapsedMs }` in turn order. */
    stops: [],
    /** Finished rounds: `{ targetMs, twist, results: [{ playerId, elapsedMs, errorMs, place, points, bullseye }] }` */
    history: [],
    winnerIds: [],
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
export const selectTurnPlayer = (state) => state.players[state.turnIndex] ?? null;
export const selectLastRound = (state) => state.history[state.history.length - 1] ?? null;

/** Players by points, then by smallest total error, best first. */
export function selectStandings(state) {
  return state.players
    .map((p, i) => ({ p, i }))
    .sort((x, y) => y.p.score - x.p.score || x.p.totalErrorMs - y.p.totalErrorMs || x.i - y.i)
    .map(({ p }) => p);
}

/** Average miss in ms, or null before a player has had a turn. */
export const averageError = (player) => (player.turns ? Math.round(player.totalErrorMs / player.turns) : null);

/** The next round's target and twist, never the same twist (or mixed target) twice in a row. */
function planRound(settings, round, previous, random) {
  const rand = createRandom(random);
  let targetMs = 10000;
  if (settings.targets === "mixed" && round > 1) {
    const options = MIXED_TARGETS_S.map((s) => s * 1000).filter((ms) => ms !== previous?.targetMs);
    targetMs = options[Math.floor(rand() * options.length)];
  }
  let twist = "peek";
  if (settings.twists && round > 1) {
    const options = TWIST_KINDS.filter((k) => k !== previous?.twist);
    twist = options[Math.floor(rand() * options.length)];
  }
  const speed = twist === "liar" ? LIAR_SPEEDS[Math.floor(rand() * LIAR_SPEEDS.length)] : 1;
  return { targetMs, twist, speed, seed: rand() };
}

/** Rank this round's stops, hand out points, and add them to the players. */
function scoreRound(state) {
  const { targetMs, twist } = state.current;
  const ranked = state.stops
    .map((s) => ({ ...s, errorMs: Math.abs(s.elapsedMs - targetMs) }))
    .sort((a, b) => a.errorMs - b.errorMs);
  // Equal misses share a place.
  const results = ranked.map((r, i) => {
    const place = ranked.findIndex((o) => o.errorMs === r.errorMs);
    const bullseye = r.errorMs <= BULLSEYE_MS;
    const points = (PLACE_POINTS[place] ?? 0) + (bullseye ? BULLSEYE_POINTS : 0);
    return { ...r, place: place + 1, points, bullseye, order: i };
  });
  const players = state.players.map((p) => {
    const r = results.find((x) => x.playerId === p.id);
    if (!r) return p;
    return {
      ...p,
      score: p.score + r.points,
      bullseyes: p.bullseyes + (r.bullseye ? 1 : 0),
      totalErrorMs: p.totalErrorMs + r.errorMs,
      turns: p.turns + 1,
    };
  });
  return { players, entry: { targetMs, twist, results } };
}

function finish(state) {
  const standings = selectStandings(state);
  const top = standings[0];
  const winnerIds = top ? standings.filter((p) => p.score === top.score && p.totalErrorMs === top.totalErrorMs).map((p) => p.id) : [];
  return { ...state, phase: PHASES.FINISHED, winnerIds, turn: { status: TURN.READY, startedAt: null }, lastEvent: makeEvent(state, { type: "finished" }) };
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
        bullseyes: 0,
        totalErrorMs: 0,
        turns: 0,
      }));
      if (players.length < MIN_PLAYERS) return state;
      const s = action.settings ?? {};
      const settings = {
        rounds: ROUND_OPTIONS.includes(s.rounds) ? s.rounds : DEFAULT_SETTINGS.rounds,
        targets: TARGET_MODES.includes(s.targets) ? s.targets : DEFAULT_SETTINGS.targets,
        twists: typeof s.twists === "boolean" ? s.twists : DEFAULT_SETTINGS.twists,
      };
      return {
        ...createInitialState(),
        phase: PHASES.TURN,
        players,
        settings,
        round: 1,
        current: planRound(settings, 1, null, randomOf(action)),
        lastEvent: makeEvent(state, { type: "start" }),
      };
    }

    case ACTIONS.START_TURN: {
      if (state.phase !== PHASES.TURN || state.turn.status !== TURN.READY) return state;
      return { ...state, turn: { status: TURN.RUNNING, startedAt: action.now } };
    }

    case ACTIONS.CANCEL: {
      // The tab was hidden mid-turn: that turn doesn't count, go again.
      if (state.phase !== PHASES.TURN || state.turn.status !== TURN.RUNNING) return state;
      return { ...state, turn: { status: TURN.READY, startedAt: null } };
    }

    case ACTIONS.STOP: {
      if (state.phase !== PHASES.TURN || state.turn.status !== TURN.RUNNING) return state;
      const player = selectTurnPlayer(state);
      const elapsedMs = Math.max(0, Math.round(action.now - state.turn.startedAt));
      const stops = [...state.stops, { playerId: player.id, elapsedMs }];
      const turn = { status: TURN.READY, startedAt: null };
      if (stops.length < state.players.length) {
        return { ...state, stops, turn, turnIndex: state.turnIndex + 1, lastEvent: makeEvent(state, { type: "stopped", playerId: player.id }) };
      }
      const { players, entry } = scoreRound({ ...state, stops });
      return {
        ...state,
        players,
        stops: [],
        turn,
        turnIndex: 0,
        history: [...state.history, entry],
        phase: PHASES.REVEAL,
        lastEvent: makeEvent(state, { type: "reveal" }),
      };
    }

    case ACTIONS.NEXT_ROUND: {
      if (state.phase !== PHASES.REVEAL) return state;
      if (state.round >= state.settings.rounds) return finish(state);
      const round = state.round + 1;
      return {
        ...state,
        phase: PHASES.TURN,
        round,
        // Start each round with a different player.
        turnIndex: 0,
        players: [...state.players.slice(1), state.players[0]],
        current: planRound(state.settings, round, state.current, randomOf(action)),
        lastEvent: makeEvent(state, { type: "round", round }),
      };
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.TURN && state.phase !== PHASES.REVEAL) return state;
      // A half-played round doesn't count.
      return finish({ ...state, stops: [] });
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        players: state.players.map((p) => ({ ...p, score: 0, bullseyes: 0, totalErrorMs: 0, turns: 0 })),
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

/** On load: a turn that was running comes back as ready (it didn't count). */
export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } };
  if (state.turn?.status === TURN.RUNNING) state.turn = { status: TURN.READY, startedAt: null };
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.players) || !Array.isArray(state.stops) || !Array.isArray(state.history) || !state.turn) return false;
  if (state.phase === PHASES.TURN && (!state.current || !state.players[state.turnIndex])) return false;
  return true;
}

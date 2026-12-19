/**
 * Tug of War — pure game engine. Two sides, one phone, as many thumbs as fit.
 *
 * The phone lies between two players (or two teams). Each side has half the
 * screen; every tap pulls the rope one notch their way. Drag the knot over your
 * line to win the round. Best of 3, 5 or 7.
 *
 *   setup ──START_GAME──▶ ready ──BEGIN──▶ pull (countdown, then GO) ──WIN──▶ point ──BEGIN──▶ pull … ▶ finished
 *
 * The tapping itself runs on the client (dozens of taps a second would be a lot
 * of saves); the engine hears when a round is won, and keeps the score.
 */

export const SIDE_COLORS = ["#dc2626", "#2563eb"];
export const sideColor = (i) => SIDE_COLORS[i % SIDE_COLORS.length];
export const defaultSideName = (i) => `Player ${i + 1}`;

export const BEST_OF_OPTIONS = [3, 5, 7];
/** How many more taps than the other side it takes to win (center to line). */
export const ROPES = Object.freeze({ light: 25, normal: 40, heavy: 60 });
export const DEFAULT_SETTINGS = Object.freeze({ bestOf: 3, rope: "normal" });
/** "3, 2, 1, PULL!" */
export const COUNTDOWN_MS = 3000;

export const PHASES = Object.freeze({ SETUP: "setup", READY: "ready", PULL: "pull", POINT: "point", FINISHED: "finished" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  BEGIN: "BEGIN",
  WIN: "WIN",
  CANCEL: "CANCEL",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** Two sides: `{ id, name, color, wins, taps }` (taps: all game). */
    sides: [],
    settings: { ...DEFAULT_SETTINGS },
    round: 0,
    /** When the current pull starts (after the countdown). */
    goAt: null,
    /** `{ winnerId, ms, taps: [a, b] }` for the round just won. */
    last: null,
    /** The quickest round win, `{ sideId, ms }`. */
    fastest: null,
    winnerId: null,
    lastEvent: null,
  };
}

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

export const winsNeeded = (settings) => Math.ceil(settings.bestOf / 2);
export const selectSide = (state, id) => state.sides.find((s) => s.id === id) ?? null;
export const ropeLength = (settings) => ROPES[settings.rope] ?? ROPES.normal;

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const drafts = (action.players ?? []).slice(0, 2);
      if (drafts.length !== 2) return state;
      const sides = drafts.map((d, i) => ({ id: String(d.id ?? (i ? "b" : "a")), name: d.name?.trim() || defaultSideName(i), color: sideColor(i), wins: 0, taps: 0 }));
      const s = action.settings ?? {};
      const settings = {
        bestOf: BEST_OF_OPTIONS.includes(s.bestOf) ? s.bestOf : DEFAULT_SETTINGS.bestOf,
        rope: ROPES[s.rope] ? s.rope : DEFAULT_SETTINGS.rope,
      };
      return { ...createInitialState(), phase: PHASES.READY, sides, settings, lastEvent: makeEvent(state, { type: "start" }) };
    }

    case ACTIONS.BEGIN: {
      if (state.phase !== PHASES.READY && state.phase !== PHASES.POINT) return state;
      return { ...state, phase: PHASES.PULL, round: state.round + 1, goAt: action.now + COUNTDOWN_MS, last: null, lastEvent: makeEvent(state, { type: "begin" }) };
    }

    case ACTIONS.WIN: {
      if (state.phase !== PHASES.PULL) return state;
      const index = state.sides.findIndex((s) => s.id === action.sideId);
      if (index < 0 || action.now < state.goAt) return state;
      const taps = [Math.max(0, action.taps?.[0] | 0), Math.max(0, action.taps?.[1] | 0)];
      const ms = action.now - state.goAt;
      const sides = state.sides.map((s, i) => ({ ...s, taps: s.taps + taps[i], wins: s.wins + (i === index ? 1 : 0) }));
      const fastest = !state.fastest || ms < state.fastest.ms ? { sideId: action.sideId, ms } : state.fastest;
      const last = { winnerId: action.sideId, ms, taps };
      const done = sides[index].wins >= winsNeeded(state.settings);
      return {
        ...state,
        sides,
        last,
        fastest,
        goAt: null,
        phase: done ? PHASES.FINISHED : PHASES.POINT,
        winnerId: done ? action.sideId : null,
        lastEvent: makeEvent(state, { type: done ? "finished" : "point", sideId: action.sideId }),
      };
    }

    case ACTIONS.CANCEL: {
      // Hidden mid-pull: call it off; the round is replayed.
      if (state.phase !== PHASES.PULL) return state;
      return { ...state, phase: state.round > 1 ? PHASES.POINT : PHASES.READY, round: state.round - 1, goAt: null };
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      const [a, b] = state.sides;
      const winnerId = a.wins === b.wins ? null : a.wins > b.wins ? a.id : b.id;
      return { ...state, phase: PHASES.FINISHED, goAt: null, winnerId, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), sides: state.sides.map((s) => ({ ...s, wins: 0, taps: 0 })), settings: state.settings };
    }

    default:
      return state;
  }
}

/** On load: a pull that was running is called off. */
export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } };
  if (state.phase === PHASES.PULL) return reducer(state, { type: ACTIONS.CANCEL });
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.sides)) return false;
  if (state.phase !== PHASES.SETUP && state.sides.length !== 2) return false;
  return true;
}

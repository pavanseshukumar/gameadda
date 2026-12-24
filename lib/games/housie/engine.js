/**
 * Housie — pure game engine for the caller's screen.
 *
 * Players play their own tickets (on paper, or however the family likes). This
 * screen draws numbers 1–90 one at a time and keeps the prize sheet: when someone
 * shouts a prize, the caller records who won it. A mistake can be undone. Each
 * prize carries points, for a fun standings table at the end.
 *
 * The draw randomness comes in on the action (`random: Math.random()`), never
 * from inside the reducer.
 *
 *   setup ──START_GAME──▶ calling ──END_GAME──▶ finished
 */

import { MAX_NUMBER, PRIZE_KEYS, prizeInfo } from "./calls";
import { pickSeconds } from "../core/turnTime";

export const MAX_PLAYERS = 12;
export const PLAYER_COLORS = [
  "#8b5cf6", "#ec4899", "#f59e0b", "#06b6d4", "#3b82f6", "#f97316",
  "#0d9488", "#78716c", "#84cc16", "#e11d48", "#6366f1", "#a16207",
];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

/** Seconds between auto calls; 0 is manual (tap for each number). */
export const PACE_OPTIONS = [0, 5, 8, 12];
/** Custom pace: long enough to say a number, short enough to keep the game moving. */
export const PACE_LIMITS = Object.freeze({ min: 3, max: 60, step: 1 });
export const DEFAULT_SETTINGS = Object.freeze({ pace: 8, voice: true, prizes: PRIZE_KEYS });

export const PHASES = Object.freeze({ SETUP: "setup", CALLING: "calling", FINISHED: "finished" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  CALL: "CALL",
  CLAIM: "CLAIM",
  UNDO_CLAIM: "UNDO_CLAIM",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, score }` */
    teams: [],
    settings: { ...DEFAULT_SETTINGS },
    /** Numbers called, in order. */
    called: [],
    /** Prizes won: `[{ prize, teamId, after }]` (`after`: how many numbers had been called). */
    claims: [],
    lastEvent: null,
  };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function cleanSettings(settings) {
  const s = settings ?? {};
  const prizes = Array.isArray(s.prizes) ? PRIZE_KEYS.filter((key) => s.prizes.includes(key)) : DEFAULT_SETTINGS.prizes;
  return {
    pace: pickSeconds(s.pace, PACE_OPTIONS, DEFAULT_SETTINGS.pace, PACE_LIMITS),
    voice: typeof s.voice === "boolean" ? s.voice : DEFAULT_SETTINGS.voice,
    prizes: prizes.length ? prizes : ["fullHouse"],
  };
}

function buildPlayers(drafts) {
  return drafts.slice(0, MAX_PLAYERS).map((draft, index) => ({
    id: String(draft.id),
    name: draft.name?.trim() || defaultPlayerName(index),
    color: playerColor(index),
    score: 0,
  }));
}

/** Points per player from the prizes they've won. */
function scoreTeams(teams, claims) {
  return teams.map((team) => ({
    ...team,
    score: claims.filter((c) => c.teamId === team.id).reduce((sum, c) => sum + (prizeInfo(c.prize)?.points ?? 0), 0),
  }));
}

/** Prizes still up for grabs, in order. */
export function openPrizes(state) {
  return state.settings.prizes.filter((key) => !state.claims.some((c) => c.prize === key));
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const teams = buildPlayers(action.teams ?? []);
      if (teams.length < 1) return state;
      return { ...state, phase: PHASES.CALLING, teams, settings: cleanSettings(action.settings), called: [], claims: [], lastEvent: null };
    }

    case ACTIONS.CALL: {
      if (state.phase !== PHASES.CALLING || state.called.length >= MAX_NUMBER || openPrizes(state).length === 0) return state;
      const calledSet = new Set(state.called);
      const left = [];
      for (let n = 1; n <= MAX_NUMBER; n++) if (!calledSet.has(n)) left.push(n);
      const random = typeof action.random === "number" && action.random >= 0 && action.random < 1 ? action.random : 0;
      const number = left[Math.floor(random * left.length)];
      return { ...state, called: [...state.called, number], lastEvent: makeEvent(state, { type: "call", number }) };
    }

    case ACTIONS.CLAIM: {
      if (state.phase !== PHASES.CALLING) return state;
      const team = state.teams.find((t) => t.id === action.teamId);
      const prize = prizeInfo(action.prize);
      if (!team || !prize || !openPrizes(state).includes(prize.key)) return state;
      const claims = [...state.claims, { prize: prize.key, teamId: team.id, after: state.called.length }];
      return { ...state, claims, teams: scoreTeams(state.teams, claims), lastEvent: makeEvent(state, { type: "won", teamId: team.id, prize: prize.key }) };
    }

    case ACTIONS.UNDO_CLAIM: {
      if (state.phase !== PHASES.CALLING || !state.claims.some((c) => c.prize === action.prize)) return state;
      const claims = state.claims.filter((c) => c.prize !== action.prize);
      return { ...state, claims, teams: scoreTeams(state.teams, claims), lastEvent: makeEvent(state, { type: "undo", prize: action.prize }) };
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.CALLING) return state;
      return { ...state, phase: PHASES.FINISHED, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), teams: state.teams.map((team) => ({ ...team, score: 0 })), settings: state.settings };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved, settings: cleanSettings(saved.settings) };
  // Saves from the ticket version had a "tickets" phase before calling.
  if (state.phase === "tickets") state.phase = PHASES.CALLING;
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.called) || !Array.isArray(state.claims)) return false;
  if (state.phase !== PHASES.SETUP && state.teams.length < 1) return false;
  return true;
}

/* ------------------------------------------------------------------ */
/* Selectors                                                            */
/* ------------------------------------------------------------------ */

export function selectTeam(state, teamId) {
  return state.teams.find((team) => team.id === teamId) ?? null;
}

export function selectLastCall(state) {
  return state.called.at(-1) ?? null;
}

/** The prizes in play, with who won each. */
export function selectPrizeBoard(state) {
  return state.settings.prizes.map((key) => ({ ...prizeInfo(key), claim: state.claims.find((c) => c.prize === key) ?? null }));
}

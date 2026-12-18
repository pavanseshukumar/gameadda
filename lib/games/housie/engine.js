/**
 * Housie — pure game engine for the caller's screen.
 *
 * Players get tickets drawn from the game's seed (see ./tickets.js), on paper or
 * on their own phones via a link. The caller's screen draws numbers 1–90 one at
 * a time. When someone shouts a prize, the caller taps Claim: the engine checks
 * that player's tickets against the numbers called so far and either awards it
 * (with points, for the standings) or calls a bogey.
 *
 * The draw randomness comes in on the action (`random: Math.random()`), and the
 * seed on START_GAME (`seed`), never from inside the reducer.
 *
 *   setup ──START_GAME──▶ tickets ──BEGIN──▶ calling ──(every prize won, or END_GAME)──▶ finished
 */

import { MAX_NUMBER, PRIZES, PRIZE_KEYS, hasPrize, makeTicket, prizeInfo } from "./tickets";

export const MAX_PLAYERS = 10;
export const PLAYER_COLORS = ["#8b5cf6", "#ec4899", "#f59e0b", "#06b6d4", "#3b82f6", "#f97316", "#0d9488", "#78716c", "#84cc16", "#e11d48"];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

export const TICKET_OPTIONS = [1, 2, 3];
/** Seconds between auto calls; 0 is manual (tap for each number). */
export const PACE_OPTIONS = [0, 5, 8, 12];
export const DEFAULT_SETTINGS = Object.freeze({ ticketsEach: 1, pace: 8, voice: true, prizes: PRIZE_KEYS });

export const PHASES = Object.freeze({ SETUP: "setup", TICKETS: "tickets", CALLING: "calling", FINISHED: "finished" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  BEGIN: "BEGIN",
  CALL: "CALL",
  CLAIM: "CLAIM",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, score, tickets: number[] }` */
    teams: [],
    settings: { ...DEFAULT_SETTINGS },
    /** Tickets are drawn from this and their number. */
    seed: 0,
    /** Numbers called, in order. */
    called: [],
    /** Prizes won: `[{ prize, teamId, ticketNo, after }]` (`after`: how many numbers had been called). */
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
    ticketsEach: TICKET_OPTIONS.includes(s.ticketsEach) ? s.ticketsEach : DEFAULT_SETTINGS.ticketsEach,
    pace: PACE_OPTIONS.includes(s.pace) ? s.pace : DEFAULT_SETTINGS.pace,
    voice: typeof s.voice === "boolean" ? s.voice : DEFAULT_SETTINGS.voice,
    prizes: prizes.length ? prizes : ["fullHouse"],
  };
}

/** Players from setup drafts, each with their ticket numbers (1, 2, 3… across the table). */
function buildPlayers(drafts, ticketsEach) {
  return drafts.slice(0, MAX_PLAYERS).map((draft, index) => ({
    id: String(draft.id),
    name: draft.name?.trim() || defaultPlayerName(index),
    color: playerColor(index),
    score: 0,
    tickets: Array.from({ length: ticketsEach }, (_, k) => index * ticketsEach + k + 1),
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
      const settings = cleanSettings(action.settings);
      const teams = buildPlayers(action.teams ?? [], settings.ticketsEach);
      if (teams.length < 1) return state;
      const seed = Number.isInteger(action.seed) ? action.seed >>> 0 : 1;
      return { ...state, phase: PHASES.TICKETS, teams, settings, seed, called: [], claims: [], lastEvent: null };
    }

    case ACTIONS.BEGIN: {
      if (state.phase !== PHASES.TICKETS) return state;
      return { ...state, phase: PHASES.CALLING, lastEvent: makeEvent(state, { type: "begin" }) };
    }

    case ACTIONS.CALL: {
      if (state.phase !== PHASES.CALLING || state.called.length >= MAX_NUMBER) return state;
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
      const ticketNo = team.tickets.find((no) => hasPrize(makeTicket(state.seed, no), prize.key, state.called));
      if (!ticketNo) {
        return { ...state, lastEvent: makeEvent(state, { type: "bogey", teamId: team.id, prize: prize.key }) };
      }
      const claims = [...state.claims, { prize: prize.key, teamId: team.id, ticketNo, after: state.called.length }];
      const teams = state.teams.map((t) => (t.id === team.id ? { ...t, score: t.score + prize.points } : t));
      const next = { ...state, teams, claims, lastEvent: makeEvent(state, { type: "won", teamId: team.id, prize: prize.key, ticketNo }) };
      // Every prize gone: that's the game.
      return openPrizes(next).length === 0 ? { ...next, phase: PHASES.FINISHED } : next;
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.CALLING && state.phase !== PHASES.TICKETS) return state;
      return { ...state, phase: PHASES.FINISHED, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        teams: state.teams.map(({ id, name, color }) => ({ id, name, color, score: 0, tickets: [] })),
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

export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  return { ...createInitialState(), ...saved, settings: cleanSettings(saved.settings) };
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.called) || !Array.isArray(state.claims)) return false;
  if (state.phase !== PHASES.SETUP && (state.teams.length < 1 || !state.teams.every((t) => Array.isArray(t.tickets)))) return false;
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

/** The claim for a prize, if it's been won. */
export function selectClaim(state, prize) {
  return state.claims.find((c) => c.prize === prize) ?? null;
}

/** The prizes in play, with who won each. */
export function selectPrizeBoard(state) {
  return PRIZES.filter((p) => state.settings.prizes.includes(p.key)).map((p) => ({ ...p, claim: selectClaim(state, p.key) }));
}

/** Link to a player's tickets, for their own phone (relative; prefix with the origin). */
export function ticketPath(state, team) {
  const params = new URLSearchParams({ s: String(state.seed), t: team.tickets.join(","), n: team.name });
  return `/games/housie/ticket?${params}`;
}

/**
 * Hum It — pure game engine.
 *
 * One player from the active team secretly sees a song, then hums it (no
 * words) while their team shouts guesses. Named in time: GUESS_POINTS to the
 * team. Out of time: every other team gets one shout to steal it for
 * STEAL_POINTS. The table judges; the phone only keeps time and score.
 *
 * Turn flow (phase PLAYING):
 *   ready ──REVEAL──▶ peek ──START──▶ running ──GOT_IT──────────────▶ turnOver
 *                                      │  ▲  └─TIME_UP / GIVE_UP─▶ steal ──STEAL──▶ turnOver
 *                                 PAUSE│  │START                (solo: straight to turnOver)
 *                                      ▼  │
 *                                     paused
 *
 * Randomness and time come in on the action (`random`, `now`), never from inside.
 */

import { addScore, buildTeams, isSolo, nextTeamIndex } from "../core/teams";
import { drawWithoutRepeat } from "../core/random";
import { LANGUAGE_KEYS, getHumSong, songIdsFor } from "./songs";

export const GUESS_POINTS = 2;
export const STEAL_POINTS = 1;
export const TURN_SECONDS_OPTIONS = [30, 45, 60];
export const SONGS_PER_TEAM_OPTIONS = [3, 5, 8];
export const DEFAULT_SETTINGS = Object.freeze({ turnSeconds: 45, songsPerTeam: 5, langs: ["telugu", "hindi"] });
/** Grace so "Got it!" at 0.1s left isn't refused by a slightly late clock. */
const TIME_GRACE_MS = 400;

export const PHASES = Object.freeze({ SETUP: "setup", PLAYING: "playing", TURN_OVER: "turnOver", FINISHED: "finished" });
export const STAGES = Object.freeze({ READY: "ready", PEEK: "peek", RUNNING: "running", PAUSED: "paused", STEAL: "steal" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  REVEAL: "REVEAL",
  START: "START",
  PAUSE: "PAUSE",
  GOT_IT: "GOT_IT",
  TIME_UP: "TIME_UP",
  GIVE_UP: "GIVE_UP",
  STEAL: "STEAL",
  NEXT: "NEXT",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    settings: { ...DEFAULT_SETTINGS },
    /** Turns finished so far; the game ends after teams × songsPerTeam. */
    turnsPlayed: 0,
    activeTeamIndex: 0,
    stage: STAGES.READY,
    songId: null,
    usedSongIds: [],
    timer: { endsAt: null, remainingMs: DEFAULT_SETTINGS.turnSeconds * 1000 },
    /** `{ outcome: "guessed"|"stolen"|"missed", teamId, points, seconds }` */
    result: null,
    lastEvent: null,
  };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function randomOf(action) {
  return typeof action.random === "number" && action.random >= 0 && action.random < 1 ? action.random : 0;
}

function cleanSettings(raw = {}) {
  const langs = Array.isArray(raw.langs) ? raw.langs.filter((l) => LANGUAGE_KEYS.includes(l)) : [];
  return {
    turnSeconds: TURN_SECONDS_OPTIONS.includes(raw.turnSeconds) ? raw.turnSeconds : DEFAULT_SETTINGS.turnSeconds,
    songsPerTeam: SONGS_PER_TEAM_OPTIONS.includes(raw.songsPerTeam) ? raw.songsPerTeam : DEFAULT_SETTINGS.songsPerTeam,
    langs: langs.length ? langs : [...DEFAULT_SETTINGS.langs],
  };
}

export const totalTurns = (state) => state.teams.length * state.settings.songsPerTeam;

/** Remaining time in ms at `now`. */
export function remainingMs(state, now) {
  return state.stage === STAGES.RUNNING ? Math.max(0, state.timer.endsAt - now) : state.timer.remainingMs;
}

const freshTimer = (state) => ({ endsAt: null, remainingMs: state.settings.turnSeconds * 1000 });

function deal(state, { random, teamIndex, avoidId = null }) {
  const draw = drawWithoutRepeat(songIdsFor(state.settings.langs), state.usedSongIds, random, avoidId);
  return {
    ...state,
    phase: PHASES.PLAYING,
    stage: STAGES.READY,
    activeTeamIndex: teamIndex,
    songId: draw.id,
    usedSongIds: draw.usedIds,
    timer: freshTimer(state),
    result: null,
    lastEvent: makeEvent(state, { type: "turn" }),
  };
}

function finishTurn(state, result) {
  const teams = result.teamId && result.points ? addScore(state.teams, result.teamId, result.points) : state.teams;
  return {
    ...state,
    teams,
    phase: PHASES.TURN_OVER,
    turnsPlayed: state.turnsPlayed + 1,
    result,
    lastEvent: makeEvent(state, { type: result.outcome, teamId: result.teamId }),
  };
}

/** Out of time (or given up): the others get one shout, or in solo it's just missed. */
function toSteal(state, type) {
  const paused = { ...state, timer: { endsAt: null, remainingMs: 0 } };
  if (isSolo(state.teams)) return finishTurn(paused, { outcome: "missed", teamId: null, points: 0, seconds: null });
  return { ...paused, stage: STAGES.STEAL, lastEvent: makeEvent(state, { type }) };
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  const playing = state.phase === PHASES.PLAYING;
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < 1) return state;
      const settings = cleanSettings(action.settings);
      return deal({ ...state, teams, settings, turnsPlayed: 0 }, { random: randomOf(action), teamIndex: 0 });
    }

    case ACTIONS.REVEAL: {
      if (!playing || state.stage !== STAGES.READY) return state;
      return { ...state, stage: STAGES.PEEK };
    }

    case ACTIONS.START: {
      // Starts humming after the peek, or resumes after a pause.
      if (!playing || (state.stage !== STAGES.PEEK && state.stage !== STAGES.PAUSED)) return state;
      return {
        ...state,
        stage: STAGES.RUNNING,
        timer: { endsAt: action.now + state.timer.remainingMs, remainingMs: state.timer.remainingMs },
        lastEvent: state.stage === STAGES.PEEK ? makeEvent(state, { type: "start" }) : state.lastEvent,
      };
    }

    case ACTIONS.PAUSE: {
      if (!playing || state.stage !== STAGES.RUNNING) return state;
      return { ...state, stage: STAGES.PAUSED, timer: { endsAt: null, remainingMs: remainingMs(state, action.now) } };
    }

    case ACTIONS.GOT_IT: {
      // From running, or from paused (the team shouted it just as someone hit pause).
      if (!playing) return state;
      if (state.stage === STAGES.RUNNING && action.now > state.timer.endsAt + TIME_GRACE_MS) return state;
      if (state.stage !== STAGES.RUNNING && state.stage !== STAGES.PAUSED) return state;
      const left = remainingMs(state, action.now);
      const team = state.teams[state.activeTeamIndex];
      const seconds = Math.max(1, Math.round((state.settings.turnSeconds * 1000 - left) / 1000));
      return finishTurn(state, { outcome: "guessed", teamId: team.id, points: GUESS_POINTS, seconds });
    }

    case ACTIONS.TIME_UP: {
      if (!playing || state.stage !== STAGES.RUNNING || action.now < state.timer.endsAt - TIME_GRACE_MS) return state;
      return toSteal(state, "timeout");
    }

    case ACTIONS.GIVE_UP: {
      if (!playing || ![STAGES.RUNNING, STAGES.PAUSED].includes(state.stage)) return state;
      return toSteal(state, "gaveUp");
    }

    case ACTIONS.STEAL: {
      if (!playing || state.stage !== STAGES.STEAL) return state;
      const active = state.teams[state.activeTeamIndex];
      const thief = state.teams.find((t) => t.id === action.teamId && t.id !== active.id);
      // `teamId: null` means nobody got it; any other id must be a team other than the hummer's.
      if (action.teamId != null && !thief) return state;
      return finishTurn(
        state,
        thief ? { outcome: "stolen", teamId: thief.id, points: STEAL_POINTS, seconds: null } : { outcome: "missed", teamId: null, points: 0, seconds: null },
      );
    }

    case ACTIONS.NEXT: {
      if (state.phase !== PHASES.TURN_OVER) return state;
      if (state.turnsPlayed >= totalTurns(state)) return { ...state, phase: PHASES.FINISHED, lastEvent: null };
      return deal(state, {
        random: randomOf(action),
        teamIndex: nextTeamIndex(state.activeTeamIndex, state.teams.length),
        avoidId: state.songId,
      });
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.PLAYING && state.phase !== PHASES.TURN_OVER) return state;
      return { ...state, phase: PHASES.FINISHED, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        teams: state.teams.map((team) => ({ ...team, score: 0 })),
        settings: state.settings,
        usedSongIds: state.usedSongIds,
      };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

/** On load: a running timer comes back paused. */
export function migrateState(saved, { now } = {}) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved, settings: cleanSettings(saved.settings) };
  if (state.stage === STAGES.RUNNING) {
    state.stage = STAGES.PAUSED;
    state.timer = { endsAt: null, remainingMs: Math.max(0, (saved.timer?.endsAt ?? 0) - (now ?? 0)) };
  }
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase) || !Object.values(STAGES).includes(state.stage)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.usedSongIds)) return false;
  if (state.phase === PHASES.PLAYING || state.phase === PHASES.TURN_OVER) {
    if (!getHumSong(state.songId) || state.teams.length < 1 || state.activeTeamIndex >= state.teams.length) return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Selectors                                                            */
/* ------------------------------------------------------------------ */

export const selectSong = (state) => getHumSong(state.songId);
export const selectActiveTeam = (state) => state.teams[state.activeTeamIndex] ?? null;
export const selectTeam = (state, id) => state.teams.find((t) => t.id === id) ?? null;
/** This team's song number, 1-based, e.g. "Song 2 of 5". */
export const selectTeamSongNumber = (state) => Math.floor(state.turnsPlayed / Math.max(1, state.teams.length)) + 1;

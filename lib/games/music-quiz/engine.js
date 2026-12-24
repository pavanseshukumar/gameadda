/**
 * Music Quiz — one pure engine for the four-option song quizzes (Music Director,
 * Name the Singer).
 *
 * Every team gets ONE question per round, always in the same order (Team 1,
 * Team 2, … then round 2 starts again with Team 1). A question is a song (title,
 * movie, an optional 30-second clip) and four options. The clock starts when the
 * team starts the question (pressing play on the clip). One pick: right scores
 * what the question is worth at that moment (START_POINTS sliding to END_POINTS
 * over the timer), wrong or out of time scores 0.
 *
 * Questions are built outside (they need network lookups and randomness) and come
 * in on the action: `{ songId, songTitle, movie, year, preview, answer, options, credit }`.
 * Time comes in as `now`.
 *
 *   ready ──START──▶ playing ──CHOOSE / TIME_UP──▶ answered ──NEXT──▶ ready (next team)
 */

import { addScore, buildTeams, nextTeamIndex } from "../core/teams";
import { pickSeconds } from "../core/turnTime";

export const START_POINTS = 100;
export const END_POINTS = 50;
const POINT_STEP = 5;
export const TURN_SECONDS_OPTIONS = [15, 20, 30];
export const DEFAULT_TURN_SECONDS = 20;
/** Custom times: the clip is 30 seconds, so there is no use for very long turns. */
export const TURN_TIME_LIMITS = Object.freeze({ min: 5, max: 120, step: 5 });
const TIME_GRACE_MS = 300;

export const PHASES = Object.freeze({ SETUP: "setup", READY: "ready", PLAYING: "playing", ANSWERED: "answered", FINISHED: "finished" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  START: "START",
  CHOOSE: "CHOOSE",
  TIME_UP: "TIME_UP",
  SKIP: "SKIP",
  NEXT: "NEXT",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    settings: { turnSeconds: DEFAULT_TURN_SECONDS },
    round: 0,
    turnInRound: 0,
    activeTeamIndex: 0,
    /** `{ songId, songTitle, movie, year, preview, answer, options, credit }` */
    question: null,
    usedSongIds: [],
    /** When the clock runs out (while playing). */
    endsAt: null,
    /** `{ teamId, choice, correct, points, timedOut }` */
    result: null,
    roundResults: {},
    lastEvent: null,
  };
}

const makeEvent = (state, event) => ({ seq: (state.lastEvent?.seq ?? 0) + 1, ...event });

export function isValidQuestion(q) {
  return (
    !!q &&
    typeof q.songId === "string" &&
    typeof q.answer === "string" &&
    Array.isArray(q.options) &&
    q.options.length >= 2 &&
    q.options.includes(q.answer) &&
    (q.preview == null || (typeof q.preview === "string" && q.preview.startsWith("https://")))
  );
}

/** What a right pick is worth with `left` ms on the clock. */
export function worthAt(state, left) {
  const total = state.settings.turnSeconds * 1000;
  const elapsed = Math.min(1, Math.max(0, (total - left) / total));
  const raw = START_POINTS - (START_POINTS - END_POINTS) * elapsed;
  return Math.max(END_POINTS, Math.ceil(raw / POINT_STEP) * POINT_STEP);
}

export function remainingMs(state, now) {
  if (state.phase !== PHASES.PLAYING || state.endsAt == null) return state.settings.turnSeconds * 1000;
  return Math.max(0, state.endsAt - now);
}

function ask(state, question, teamIndex) {
  return {
    ...state,
    phase: PHASES.READY,
    activeTeamIndex: teamIndex,
    question,
    usedSongIds: [...state.usedSongIds.filter((id) => id !== question.songId), question.songId].slice(-200),
    endsAt: null,
    result: null,
    lastEvent: null,
  };
}

function finish(state, { choice, timedOut, now }) {
  const team = state.teams[state.activeTeamIndex];
  const correct = !timedOut && choice === state.question.answer;
  const points = correct ? worthAt(state, remainingMs(state, now)) : 0;
  const result = { teamId: team.id, choice: choice ?? null, correct, points, timedOut };
  return {
    ...state,
    teams: points ? addScore(state.teams, team.id, points) : state.teams,
    phase: PHASES.ANSWERED,
    endsAt: null,
    result,
    roundResults: { ...state.roundResults, [team.id]: result },
    lastEvent: makeEvent(state, { type: correct ? "right" : timedOut ? "timeout" : "wrong", teamId: team.id, points }),
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP || !isValidQuestion(action.question)) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < 1) return state;
      const turnSeconds = pickSeconds(action.settings?.turnSeconds, TURN_SECONDS_OPTIONS, DEFAULT_TURN_SECONDS, TURN_TIME_LIMITS);
      return ask({ ...state, teams, settings: { turnSeconds }, round: 1, turnInRound: 0, roundResults: {} }, action.question, 0);
    }

    case ACTIONS.START: {
      if (state.phase !== PHASES.READY) return state;
      return { ...state, phase: PHASES.PLAYING, endsAt: (action.now ?? 0) + state.settings.turnSeconds * 1000 };
    }

    case ACTIONS.CHOOSE: {
      if (state.phase !== PHASES.PLAYING || !state.question.options.includes(action.choice)) return state;
      if ((action.now ?? 0) > state.endsAt + TIME_GRACE_MS) return state;
      return finish(state, { choice: action.choice, timedOut: false, now: action.now ?? 0 });
    }

    case ACTIONS.TIME_UP: {
      if (state.phase !== PHASES.PLAYING || (action.now ?? 0) < state.endsAt - TIME_GRACE_MS) return state;
      return finish(state, { choice: null, timedOut: true, now: action.now ?? 0 });
    }

    case ACTIONS.SKIP: {
      // Swap the question before it starts (the clip won't play, or it's too easy).
      if (state.phase !== PHASES.READY || !isValidQuestion(action.question)) return state;
      return ask(state, action.question, state.activeTeamIndex);
    }

    case ACTIONS.NEXT: {
      if (state.phase !== PHASES.ANSWERED || !isValidQuestion(action.question)) return state;
      const played = state.turnInRound + 1;
      const nextTeam = nextTeamIndex(state.activeTeamIndex, state.teams.length);
      if (played < state.teams.length) return ask({ ...state, turnInRound: played }, action.question, nextTeam);
      // A new round carries on from the next team, so nobody plays twice in a row.
      return ask({ ...state, round: state.round + 1, turnInRound: 0, roundResults: {} }, action.question, nextTeam);
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      return { ...state, phase: PHASES.FINISHED, endsAt: null, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), teams: state.teams.map((t) => ({ ...t, score: 0 })), settings: state.settings, usedSongIds: state.usedSongIds };
    }

    default:
      return state;
  }
}

/** On load: a question that was playing goes back to ready (the clock can't survive a reload). */
export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved };
  return state.phase === PHASES.PLAYING ? { ...state, phase: PHASES.READY, endsAt: null } : state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object" || !Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.usedSongIds)) return false;
  if (state.phase !== PHASES.SETUP && state.phase !== PHASES.FINISHED) {
    if (state.teams.length < 1 || !isValidQuestion(state.question) || state.activeTeamIndex >= state.teams.length) return false;
  }
  return true;
}

export const selectActiveTeam = (state) => state.teams[state.activeTeamIndex] ?? null;
export const selectNextTeam = (state) =>
  state.turnInRound + 1 >= state.teams.length ? null : state.teams[nextTeamIndex(state.activeTeamIndex, state.teams.length)];

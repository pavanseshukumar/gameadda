/**
 * Tagline Trail — pure game engine.
 *
 * Name the Telugu film from the line on its poster.
 *
 * Trail mode: the clues come one at a time and each one makes the film cheaper.
 *   step 0  the tagline                 4 points
 *   step 1  + year and genre            3 points
 *   step 2  + the lead stars            2 points
 *   step 3  + four films to choose from 1 point
 * Steps 0–2 take a typed guess; a wrong guess (or "Next clue") moves the trail on.
 * At step 3 a wrong pick ends the card with nothing.
 *
 * Quick-fire mode: the tagline and four films straight away, QUICK_SECONDS to pick.
 * Right is a point.
 *
 * Teams (or one solo player) take a card each in turn. Randomness and time come in on
 * the action (`random`, `now`).
 *
 *   setup ──START_GAME──▶ play ──GUESS / PICK / TIME_UP──▶ reveal ──NEXT──▶ play … finished
 */

import { addScore, buildTeams, nextTeamIndex } from "../core/teams";
import { drawWithoutRepeat } from "../core/random";
import { createRandom } from "../core/shuffle";
import { isGuessCorrect, titleKey } from "../core/movieTitles";
import { DECOYS, TAGLINE_CARDS, getCard } from "./taglines";

export const MODES = Object.freeze({ TRAIL: "trail", QUICK: "quick" });
export const CARDS_OPTIONS = [3, 5, 8];
export const DEFAULTS = Object.freeze({ mode: MODES.TRAIL, cards: 5 });
/** Points for naming the film at each step of the trail. */
export const STEP_POINTS = Object.freeze([4, 3, 2, 1]);
export const LAST_STEP = STEP_POINTS.length - 1;
export const QUICK_SECONDS = 15;
const GRACE_MS = 400;
const MAX_WRONG_KEPT = 6;

export const CARD_COUNT = TAGLINE_CARDS.length;
const CARD_IDS = TAGLINE_CARDS.map((card) => card.id);

export const PHASES = Object.freeze({ SETUP: "setup", PLAY: "play", REVEAL: "reveal", FINISHED: "finished" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  GUESS: "GUESS",
  NEXT_CLUE: "NEXT_CLUE",
  PICK: "PICK",
  TIME_UP: "TIME_UP",
  NEXT: "NEXT",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    settings: { ...DEFAULTS },
    activeTeamIndex: 0,
    /** Cards played so far this game (the one on screen included). */
    played: 0,
    /** `{ id, step, options: id[], wrong: string[], endsAt }` */
    card: null,
    /** How the card ended: `{ correct, points, pickedId }`. */
    last: null,
    usedIds: [],
    lastEvent: null,
  };
}

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function sanitizeSettings(raw = {}) {
  return {
    mode: Object.values(MODES).includes(raw.mode) ? raw.mode : DEFAULTS.mode,
    cards: CARDS_OPTIONS.includes(raw.cards) ? raw.cards : DEFAULTS.cards,
  };
}

/** Three well-known wrong answers near the film's year, plus the film, shuffled. */
function optionsFor(card, rand) {
  const key = titleKey(card.title);
  const taken = new Set([key]);
  const near = DECOYS.filter((d) => Math.abs(d.year - card.year) <= 4);
  const pool = near.length >= 8 ? near : DECOYS;
  const picks = [];
  const order = pool.map((d) => ({ d, r: rand() })).sort((a, b) => a.r - b.r);
  for (const { d } of order) {
    const k = titleKey(d.title);
    if (d.id === card.id || taken.has(k)) continue;
    taken.add(k);
    picks.push(d.id);
    if (picks.length === 3) break;
  }
  const all = [card.id, ...picks];
  return all.map((id) => ({ id, r: rand() })).sort((a, b) => a.r - b.r).map((o) => o.id);
}

const DECOY_BY_ID = new Map(DECOYS.map((d) => [d.id, d]));
/** The title shown for a four-choice option. */
export const optionTitle = (id) => getCard(id)?.title ?? DECOY_BY_ID.get(id)?.title ?? "";

function deal(state, random, now) {
  const rand = createRandom(random);
  const { id, usedIds } = drawWithoutRepeat(CARD_IDS, state.usedIds, rand());
  const quick = state.settings.mode === MODES.QUICK;
  return {
    ...state,
    phase: PHASES.PLAY,
    played: state.played + 1,
    usedIds,
    last: null,
    card: {
      id,
      step: quick ? LAST_STEP : 0,
      options: optionsFor(getCard(id), rand),
      wrong: [],
      endsAt: quick ? now + QUICK_SECONDS * 1000 : null,
    },
  };
}

/** The card ends: score it and show the film. */
function finish(state, correct, pickedId = null) {
  const team = state.teams[state.activeTeamIndex];
  const quick = state.settings.mode === MODES.QUICK;
  const points = correct ? (quick ? 1 : STEP_POINTS[state.card.step]) : 0;
  return {
    ...state,
    phase: PHASES.REVEAL,
    teams: points ? addScore(state.teams, team.id, points) : state.teams,
    card: { ...state.card, endsAt: null },
    last: { correct, points, pickedId },
    lastEvent: makeEvent(state, { type: correct ? "correct" : "miss", teamId: team.id, points }),
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP || CARD_COUNT === 0) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < 1) return state;
      const next = { ...createInitialState(), teams, settings: sanitizeSettings(action.settings), usedIds: state.usedIds, lastEvent: makeEvent(state, { type: "start" }) };
      return deal(next, action.random, action.now);
    }

    case ACTIONS.GUESS: {
      // A typed guess, on the trail's first three steps.
      if (state.phase !== PHASES.PLAY || state.settings.mode !== MODES.TRAIL || state.card.step >= LAST_STEP) return state;
      const guess = String(action.guess ?? "").trim();
      if (!guess) return state;
      if (isGuessCorrect(getCard(state.card.id), guess)) return finish(state, true);
      const wrong = [guess, ...state.card.wrong].slice(0, MAX_WRONG_KEPT);
      return { ...state, card: { ...state.card, step: state.card.step + 1, wrong }, lastEvent: makeEvent(state, { type: "wrong" }) };
    }

    case ACTIONS.NEXT_CLUE: {
      if (state.phase !== PHASES.PLAY || state.settings.mode !== MODES.TRAIL || state.card.step >= LAST_STEP) return state;
      return { ...state, card: { ...state.card, step: state.card.step + 1 } };
    }

    case ACTIONS.PICK: {
      if (state.phase !== PHASES.PLAY || state.card.step !== LAST_STEP || !state.card.options.includes(action.id)) return state;
      if (state.card.endsAt && action.now > state.card.endsAt + GRACE_MS) return state;
      return finish(state, action.id === state.card.id, action.id);
    }

    case ACTIONS.TIME_UP: {
      if (state.phase !== PHASES.PLAY || !state.card.endsAt || action.now < state.card.endsAt) return state;
      return finish(state, false);
    }

    case ACTIONS.NEXT: {
      if (state.phase !== PHASES.REVEAL) return state;
      if (state.played >= state.settings.cards * state.teams.length) {
        return { ...state, phase: PHASES.FINISHED, lastEvent: makeEvent(state, { type: "finished" }) };
      }
      return deal({ ...state, activeTeamIndex: nextTeamIndex(state.activeTeamIndex, state.teams.length) }, action.random, action.now);
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      return { ...state, phase: PHASES.FINISHED, card: null };
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), teams: state.teams.map((t) => ({ ...t, score: 0 })), settings: state.settings, usedIds: state.usedIds };
    }

    default:
      return state;
  }
}

export function migrateState(saved, { now } = {}) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved };
  // A quick-fire clock that ran out while the page was closed: give a fresh one.
  if (state.phase === PHASES.PLAY && state.card?.endsAt && now && state.card.endsAt < now) {
    state.card = { ...state.card, endsAt: now + QUICK_SECONDS * 1000 };
  }
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.usedIds)) return false;
  if (state.phase === PHASES.PLAY || state.phase === PHASES.REVEAL) {
    if (!state.teams.length || state.activeTeamIndex >= state.teams.length) return false;
    if (!state.card || !getCard(state.card.id) || !Array.isArray(state.card.options)) return false;
  }
  return true;
}

export const selectActiveTeam = (state) => state.teams[state.activeTeamIndex] ?? null;
export const selectCard = (state) => (state.card ? getCard(state.card.id) : null);
export const totalCards = (state) => state.settings.cards * state.teams.length;
export const remainingMs = (state, now) => (state.card?.endsAt ? Math.max(0, state.card.endsAt - now) : 0);

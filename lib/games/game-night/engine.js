/**
 * Game Night — pure engine. A line-up of 3–5 games played by the same teams, with one
 * running score across them.
 *
 * Games score on wildly different scales (Jumble Rumble in hundreds, Dumb Charades in
 * ones), so the night only counts places: PLACE_POINTS for 1st, 2nd and 3rd in each
 * game. Teams that tie share the better place, and the place after it is skipped. A
 * team that never scored in a game gets nothing for it. With `finale` on, the last game
 * counts double, so the night stays open to the end.
 *
 * The games themselves know nothing about this: their setup screen (TeamSetup) takes
 * its teams from here, and their results screen (NightActions) reports the places back.
 */

import { buildTeams, rankTeams } from "../core/teams";
import { isTurnCount, maxTurns, turnsFor } from "./turns";

export const PLACE_POINTS = [5, 3, 1];
export const MIN_GAMES = 3;
export const MAX_GAMES = 5;

export const PHASES = Object.freeze({ SETUP: "setup", PLAYING: "playing", FINISHED: "finished" });

export const ACTIONS = Object.freeze({
  START_NIGHT: "START_NIGHT",
  SET_TURNS: "SET_TURNS",
  START_GAME: "START_GAME",
  RECORD: "RECORD",
  SKIP_GAME: "SKIP_GAME",
  END_NIGHT: "END_NIGHT",
  NEW_NIGHT: "NEW_NIGHT",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    /** Slugs in playing order. */
    games: [],
    finale: true,
    /** How long each game runs, `{ [slug]: n }`. See turns.js. */
    turns: {},
    /** One per game played: `{ slug, points: { [teamId]: n }, winners: teamId[], double }`. The next game is `games[results.length]`. */
    results: [],
    /** The current game has been started, so opening it again resumes it. */
    started: false,
  };
}

/** Points by team for a finished game. `places`: team ids by place, ties together, non-scorers left out. */
export function pointsForPlaces(places, double = false) {
  const points = {};
  let ahead = 0;
  for (const ids of places) {
    for (const id of ids) points[id] = (PLACE_POINTS[ahead] ?? 0) * (double ? 2 : 1);
    ahead += ids.length;
  }
  return points;
}

/** Group a sorted list into places: neighbours with the same key tie. */
export function placesBy(sorted, keyOf) {
  const places = [];
  let last;
  for (const item of sorted) {
    const key = String(keyOf(item));
    if (places.length && key === last) places.at(-1).push(item.id);
    else places.push([item.id]);
    last = key;
  }
  return places;
}

/** Places for the many games decided on points alone. */
export const placesByScore = (teams) => placesBy(rankTeams(teams).filter((t) => t.score > 0), (t) => t.score);

export const currentSlug = (state) => (state?.phase === PHASES.PLAYING ? (state.games[state.results.length] ?? null) : null);

/** Is the game about to be played the last one, counting double? */
export const isDouble = (state) => state.finale && state.results.length === state.games.length - 1;

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_NIGHT: {
      if (state.phase !== PHASES.SETUP) return state;
      const teams = buildTeams(action.teams ?? []);
      const games = [...new Set(action.games ?? [])].slice(0, MAX_GAMES);
      if (teams.length < 2 || games.length < MIN_GAMES) return state;
      return { ...createInitialState(), phase: PHASES.PLAYING, teams, games, finale: action.finale !== false, turns: Object.fromEntries(games.map((g) => [g, turnsFor(action.turns, g)])) };
    }

    case ACTIONS.SET_TURNS: {
      // Up to the moment the game starts.
      if (action.slug !== currentSlug(state) || state.started || !isTurnCount(action.turns, maxTurns(action.slug))) return state;
      return { ...state, turns: { ...state.turns, [action.slug]: action.turns } };
    }

    case ACTIONS.START_GAME: {
      if (action.slug !== currentSlug(state) || state.started) return state;
      return { ...state, started: true };
    }

    case ACTIONS.RECORD: {
      if (action.slug !== currentSlug(state)) return state;
      const known = new Set(state.teams.map((t) => t.id));
      const places = (action.places ?? []).map((ids) => ids.filter((id) => known.has(id))).filter((ids) => ids.length);
      const double = isDouble(state);
      const results = [...state.results, { slug: action.slug, points: pointsForPlaces(places, double), winners: places[0] ?? [], double }];
      return { ...state, results, started: false, phase: results.length >= state.games.length ? PHASES.FINISHED : state.phase };
    }

    case ACTIONS.SKIP_GAME: {
      const slug = currentSlug(state);
      if (!slug) return state;
      const games = state.games.filter((g) => g !== slug);
      if (games.length > state.results.length) return { ...state, games, started: false };
      return { ...state, games, started: false, phase: state.results.length ? PHASES.FINISHED : PHASES.SETUP };
    }

    case ACTIONS.END_NIGHT: {
      if (state.phase !== PHASES.PLAYING) return state;
      return { ...state, started: false, phase: state.results.length ? PHASES.FINISHED : PHASES.SETUP };
    }

    case ACTIONS.NEW_NIGHT:
      return { ...createInitialState(), teams: state.teams, finale: state.finale, turns: state.turns };

    default:
      return state;
  }
}

export function isValidState(state) {
  if (!state || typeof state !== "object" || !Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.games) || !Array.isArray(state.results)) return false;
  return state.phase === PHASES.SETUP || state.teams.length >= 2;
}

/* ------------------------------------------------------------------ */
/* Selectors                                                            */
/* ------------------------------------------------------------------ */

/** The teams with their night score, and how many games each has won. */
export function selectTotals(state) {
  return state.teams.map((team) => ({
    ...team,
    score: state.results.reduce((sum, r) => sum + (r.points[team.id] ?? 0), 0),
    wins: state.results.filter((r) => r.winners.includes(team.id)).length,
  }));
}

/** Who won the night: most points, then most games won. Several when it's a true tie, none when nobody scored. */
export function selectChampions(state) {
  const totals = selectTotals(state).filter((t) => t.score > 0);
  const top = Math.max(0, ...totals.map((t) => t.score));
  const leaders = totals.filter((t) => t.score === top);
  const wins = Math.max(0, ...leaders.map((t) => t.wins));
  return leaders.filter((t) => t.wins === wins);
}

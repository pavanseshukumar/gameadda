import { TMDB_FILMS } from "../core/tmdbFilms";

/**
 * Telugu movie titles for Jumble Rumble (and Release Ladder and Fill the Film, which
 * share its pool): every film in the TMDB snapshot whose title makes fair tiles.
 * The list ships with the app (core/tmdbFilms.js), so the games also play offline.
 *
 * @typedef {Object} Movie
 * @property {string} id       "tm-<TMDB id>"
 * @property {string} title    tile-friendly English title
 * @property {number} [year]   the "Year" clue
 * @property {string} [lead]   the "Starring" clue: the two top-billed stars
 * @property {string} [director]
 * @property {string} [music]
 */

/** Upper-case words of letters only, e.g. "Hi Nanna" → ["HI", "NANNA"]. */
export function answerWords(movie) {
  return movie.title
    .toUpperCase()
    .replace(/[^A-Z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

/** Dedupe key: two movies with the same tile letters are the same puzzle. */
function answerKey(movie) {
  return answerWords(movie).join(" ");
}

const MIN_LETTERS = 3;
const MAX_LETTERS = 22;
const MAX_WORDS = 4;

/**
 * Turn a raw English title from an outside source into a tile-friendly one,
 * or return "" when it can't be played: "Jalsa (2008 film)" → "Jalsa",
 * accents dropped, anything with digits or non-Latin letters rejected
 * ("Arya 2" would jumble to just ARYA, which is a different movie).
 */
export function cleanTitle(raw) {
  const title = String(raw ?? "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!title || /\d/.test(title) || !/^[A-Za-z\s:'’.,!?&-]+$/.test(title)) return "";
  return title;
}

/** True when a movie makes a fair puzzle: 3–22 letters across at most 4 words. */
export function isPlayable(movie) {
  if (!movie || typeof movie.id !== "string" || typeof movie.title !== "string") return false;
  const words = answerWords(movie);
  const letters = words.join("").length;
  return words.length <= MAX_WORDS && letters >= MIN_LETTERS && letters <= MAX_LETTERS;
}

/** Combine pools, keeping the first copy of each title. */
export function mergeMovies(...lists) {
  const seen = new Set();
  const merged = [];
  for (const movie of lists.flat()) {
    if (!isPlayable(movie)) continue;
    const key = answerKey(movie);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(movie);
  }
  return merged;
}

function defineMovies() {
  const list = [];
  for (const film of TMDB_FILMS) {
    const title = cleanTitle(film.title);
    if (!title) continue;
    const movie = { id: film.id, title, year: film.year };
    if (film.leads.length) movie.lead = film.leads.join(" & ");
    if (film.director) movie.director = film.director;
    if (film.music) movie.music = film.music;
    list.push(movie);
  }
  // One per title, best known first (the list comes sorted by TMDB votes).
  return Object.freeze(mergeMovies(list).map((movie) => Object.freeze(movie)));
}

/** @type {readonly Movie[]} */
export const MOVIES = defineMovies();
const MOVIES_BY_ID = new Map(MOVIES.map((movie) => [movie.id, movie]));

export function getMovieById(id) {
  return MOVIES_BY_ID.get(id) ?? null;
}

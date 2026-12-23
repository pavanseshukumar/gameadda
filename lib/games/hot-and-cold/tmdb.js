/**
 * Server-only: Telugu films and the people behind them, from the TMDB snapshot
 * (see core/tmdb.js). Hot & Cold scores how close a guess is to the secret movie
 * from these links; Star Trio, Director's Cut and Missing Link use the same pool.
 *
 * Response shape (compact):
 *   people: { [personId]: name }            directors, cast and composers
 *   movies: [{ id, title, year?, aliases?, votes, d?, c?, m?, g? }]
 *     d / c / m: director, cast (billing order, lead first) and composer ids;
 *     g: genre names; votes: TMDB vote count (how well known the film is)
 */

import { cleanTitle, titleKey } from "../core/movieTitles";
import { tmdbMovieId, tmdbMovies, tmdbPeople, yearOf } from "../core/tmdb";

const MAX_ALIASES = 5;

/** @returns {{ people: Record<string, string>, movies: object[] }} */
export function hotColdData() {
  const people = tmdbPeople();
  const movies = [];
  const named = new Set();
  for (const film of tmdbMovies()) {
    // Titles cleanTitle can't take ("#Single", "(Tillu)²") are still guessable as typed.
    const title = cleanTitle(film.title) || film.title.trim();
    if (!title) continue;
    const movie = { id: tmdbMovieId(film.id), title, votes: film.votes };
    const year = yearOf(film);
    if (year) movie.year = year;

    const seen = new Set([titleKey(title)]);
    const aliases = [];
    for (const raw of film.aliases ?? []) {
      const alias = cleanTitle(raw);
      if (alias && !seen.has(titleKey(alias))) {
        seen.add(titleKey(alias));
        aliases.push(alias);
      }
    }
    if (aliases.length) movie.aliases = aliases.slice(0, MAX_ALIASES);

    for (const [key, ids] of [
      ["d", film.directors],
      ["c", film.cast],
      ["m", film.composers],
    ]) {
      const known = (ids ?? []).filter((id) => people[id]);
      if (!known.length) continue;
      movie[key] = known;
      for (const id of known) named.add(id);
    }
    if (film.genres?.length) movie.g = film.genres;
    movies.push(movie);
  }
  if (movies.length === 0) throw new Error("No films in the TMDB snapshot");
  return { people: Object.fromEntries([...named].map((id) => [id, people[id]])), movies };
}

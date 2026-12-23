/**
 * Server-only: Poster Puzzle's films, from the TMDB snapshot (see core/tmdb.js).
 *
 * Every film arrives with its poster URL already (TMDB's image CDN serves browsers
 * directly), plus the clues: year, the top-billed stars, director and music.
 */

import { cleanTitle, titleKey } from "../core/movieTitles";
import { joinFirst, namesOf, posterUrl, tmdbMovieId, tmdbMovies, yearOf } from "../core/tmdb";

/** Films released in or after this year: their posters are what today's players have actually seen. */
export const MIN_YEAR = 2000;
/** Well-known enough to recognise from a blurred poster. */
const MIN_VOTES = 10;
/** Wide enough for a phone at 2–3× pixel density; TMDB sizes are w342, w500, w780. */
const POSTER_SIZE = "w500";
const MAX_ALIASES = 6;

/** @returns {import("../core/movieTitles").PosterMovie[]} */
export function posterMovies() {
  const movies = [];
  for (const film of tmdbMovies()) {
    const year = yearOf(film);
    const poster = posterUrl(film.poster, POSTER_SIZE);
    const title = cleanTitle(film.title);
    if (!poster || !title || film.votes < MIN_VOTES || !(year >= MIN_YEAR)) continue;

    const movie = { id: tmdbMovieId(film.id), title, year, poster, tmdb: film.id };
    // Other accepted spellings ("Baahubali: The Beginning" for "Bahubali: The Beginning").
    const keys = new Set([titleKey(title)]);
    const aliases = [];
    for (const raw of film.aliases ?? []) {
      const alias = cleanTitle(raw);
      if (!alias || keys.has(titleKey(alias))) continue;
      keys.add(titleKey(alias));
      aliases.push(alias);
    }
    if (aliases.length) movie.aliases = aliases.slice(0, MAX_ALIASES);
    // TMDB keeps the cast in billing order, so these are the leads.
    const lead = joinFirst(namesOf(film.cast));
    const director = joinFirst(namesOf(film.directors));
    const music = joinFirst(namesOf(film.composers));
    if (lead) movie.lead = lead;
    if (director) movie.director = director;
    if (music) movie.music = music;
    movies.push(movie);
  }
  if (movies.length === 0) throw new Error("No playable films in the TMDB snapshot");
  return movies;
}

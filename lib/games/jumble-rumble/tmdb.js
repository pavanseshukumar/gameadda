/**
 * Server-only: Telugu films for Jumble Rumble (and Release Ladder and Fill the Film,
 * which share its pool), from the TMDB snapshot (see core/tmdb.js).
 *
 * Any year, as long as enough TMDB users have rated the film that players will
 * know it. Clues: year, the top-billed stars, director and music.
 */

import { joinFirst, namesOf, tmdbMovieId, tmdbMovies, yearOf } from "../core/tmdb";
import { cleanTitle, mergeMovies } from "./movies";

/** Rated by at least this many TMDB users. */
const MIN_VOTES = 8;

/** @returns {import("./movies").Movie[]} */
export function tollywoodMovies() {
  const movies = [];
  for (const film of tmdbMovies()) {
    // Jumble Rumble's cleanTitle: tile-friendly letters only ("Arya 2" is left out).
    const title = cleanTitle(film.title);
    if (!title || film.votes < MIN_VOTES) continue;
    const movie = { id: tmdbMovieId(film.id), title };
    const year = yearOf(film);
    if (year) movie.year = year;
    // TMDB keeps the cast in billing order, so these are the leads.
    const lead = joinFirst(namesOf(film.cast));
    const director = joinFirst(namesOf(film.directors));
    const music = joinFirst(namesOf(film.composers));
    if (lead) movie.lead = lead;
    if (director) movie.director = director;
    if (music) movie.music = music;
    movies.push(movie);
  }
  const playable = mergeMovies(movies);
  if (playable.length === 0) throw new Error("No playable films in the TMDB snapshot");
  return playable;
}

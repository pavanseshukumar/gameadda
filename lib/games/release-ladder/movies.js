import { cleanTitle } from "../core/movieTitles";
import { TMDB_FILMS } from "../core/tmdbFilms";

/**
 * Release Ladder's films: every film of the TMDB snapshot (core/tmdbFilms.js,
 * shipped with the app). Unlike Jumble Rumble, any title works here, digits
 * included ("Pushpa 2"): players only sort them by year.
 *
 * @type {readonly { id: string, title: string, year: number, lead?: string }[]}
 */
export const LADDER_MOVIES = Object.freeze(
  TMDB_FILMS.map((film) => {
    const title = cleanTitle(film.title);
    if (!title) return null;
    return Object.freeze({ id: film.id, title, year: film.year, ...(film.leads.length ? { lead: film.leads.join(" & ") } : {}) });
  }).filter(Boolean),
);

/** The pool as the setup screen shows it. */
export const LADDER_POOL = Object.freeze({ movies: LADDER_MOVIES, source: "bundled" });

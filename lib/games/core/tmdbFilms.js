/**
 * Every Telugu film in the TMDB snapshot, for the games that ship their films in
 * their own bundle so they also play offline: Jumble Rumble, Release Ladder, Fill
 * the Film, Dumb Charades and Head Rush. The list (tmdb-films.json) is written by
 * scripts/fetch-tmdb.mjs with the snapshot, so it refreshes with every build.
 *
 * This product uses the TMDB API but is not endorsed or certified by TMDB.
 */

import FILMS from "./tmdb-films.json";
import { shortName } from "./shortNames";

export { shortName };

/**
 * @typedef {Object} TmdbFilm
 * @property {string} id         "tm-<TMDB id>", the same id the TMDB-backed games use
 * @property {string} title      TMDB's English title, as is ("Bāhubali: The Beginning")
 * @property {number} year
 * @property {number} votes      TMDB vote count: how well known the film is
 * @property {string[]} leads    the two top-billed stars
 * @property {string} [director]
 * @property {string} [music]
 */

/** @type {readonly TmdbFilm[]} best known first */
export const TMDB_FILMS = Object.freeze(
  FILMS.map((film) =>
    Object.freeze({
      id: `tm-${film.id}`,
      title: film.title,
      year: film.year,
      votes: film.votes ?? 0,
      leads: (film.leads ?? []).filter(Boolean).map(shortName),
      ...(film.director ? { director: film.director } : {}),
      ...(film.music ? { music: film.music } : {}),
    }),
  ),
);

/** Stars billed in the top two of at least `minFilms` of `films`, busiest first. */
export function leadingStars(minFilms = 2, films = TMDB_FILMS) {
  const counts = new Map();
  for (const film of films) for (const name of film.leads) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].filter(([, n]) => n >= minFilms).sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

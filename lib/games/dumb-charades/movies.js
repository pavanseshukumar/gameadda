import { cleanTitle } from "../core/movieTitles";
import { filmsIn } from "../core/popularFilms";
import { TMDB_FILMS } from "../core/tmdbFilms";

/**
 * Dumb Charades' deck: every Telugu film in the TMDB snapshot, 2000 on (core/tmdbFilms.js,
 * shipped with the app, so the game plays offline), best known first.
 *
 * `year` and `lead` are shown only to the actor, so they're sure which film it
 * is. Ids are TMDB's and stay stable (saved games keep `usedIds`).
 */
export const CHARADES_MOVIES = Object.freeze(
  TMDB_FILMS.map((film) => {
    const title = cleanTitle(film.title);
    if (!title) return null;
    return Object.freeze({ id: film.id, title, year: film.year, ...(film.leads[0] ? { lead: film.leads[0] } : {}) });
  }).filter(Boolean),
);

/** The eras a game can draw from. */
export const ERAS = [
  { id: "2000s", label: "2000–2009", from: 2000, to: 2009, color: "#f59e0b" },
  { id: "2010s", label: "2010–2019", from: 2010, to: 2019, color: "#ec4899" },
  { id: "2020s", label: "2020 on", from: 2020, to: 9999, color: "#06b6d4" },
];

const BY_ID = new Map(CHARADES_MOVIES.map((m) => [m.id, m]));
export const getMovie = (id) => BY_ID.get(id) ?? null;

/** Movie ids in the chosen eras and film set ("popular" or "all"). */
export function movieIdsIn(eraIds, filmSet) {
  const eras = ERAS.filter((e) => eraIds.includes(e.id));
  return filmsIn(filmSet, CHARADES_MOVIES).filter((m) => eras.some((e) => m.year >= e.from && m.year <= e.to)).map((m) => m.id);
}

/** Words to act, as the actor counts them on their fingers ("Kalki 2898 AD" is 3). */
export const wordCount = (title) => title.split(/\s+/).filter(Boolean).length;

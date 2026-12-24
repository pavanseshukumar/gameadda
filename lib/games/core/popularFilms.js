import POPULAR_IDS from "./popular-films.json";

/**
 * The movie games' "Popular / All films" choice, kept in each game's settings as `films`.
 *
 * Popular is the 400 most rated films on TMDB plus the ones added by hand in
 * popular-picks.json. scripts/tmdb-derived.mjs puts the two together in popular-films.json.
 */

export const DEFAULT_FILM_SET = "popular";

/** A saved or chosen value, made safe: "popular" or "all". */
export const pickFilmSet = (value) => (value === "all" ? "all" : DEFAULT_FILM_SET);

const POPULAR = new Set(POPULAR_IDS.map((id) => `tm-${id}`));

/** @param {string} id  a game's film id, "tm-<TMDB id>" */
export const isPopular = (id) => POPULAR.has(id);

/** What the setup screens say about the choice. */
export const FILM_SET_NOTE = "Popular keeps to films most people know.";

/** The two options, with how many of the game's films are in each. */
export function filmSetOptions(popular, all, allLabel = "All films") {
  const count = (n) => (n == null ? undefined : `${n.toLocaleString()} films`);
  return [
    { value: "popular", label: "Popular", hint: count(popular) },
    { value: "all", label: allLabel, hint: count(all) },
  ];
}

/** The popular part of each list asked for, worked out once. */
const popularParts = new WeakMap();

/**
 * The films of `list` (or their ids) that are in the set.
 *
 * @template {string | { id: string }} T
 * @param {"popular" | "all"} set
 * @param {readonly T[]} list
 * @returns {readonly T[]}
 */
export function filmsIn(set, list) {
  if (pickFilmSet(set) === "all") return list;
  if (!popularParts.has(list)) popularParts.set(list, list.filter((film) => isPopular(typeof film === "string" ? film : film.id)));
  return popularParts.get(list);
}

import { cleanTitle } from "./movieTitles";
import { shortName } from "./shortNames";

/**
 * A film row from one of the TMDB game lists (The Gist, Cast List) as the games use
 * it: the clue fields of core/movieClues.js plus the typed-guess spellings.
 *
 * @typedef {Object} GameFilm
 * @property {string} id         "tm-<TMDB id>"
 * @property {string} title
 * @property {number} year
 * @property {string} [lead]     the two top-billed stars
 * @property {string} [director]
 * @property {string} [music]
 * @property {string[]} aliases  other accepted spellings
 */

/** @returns {GameFilm & typeof extra | null} null when the title has no English spelling. */
export function fromTmdb(row, extra) {
  const title = cleanTitle(row.title);
  if (!title) return null;
  const leads = (row.leads ?? []).map(shortName);
  return Object.freeze({
    id: `tm-${row.id}`,
    title,
    year: row.year,
    ...(leads.length ? { lead: leads.join(" & ") } : {}),
    ...(row.director ? { director: row.director } : {}),
    ...(row.music ? { music: row.music } : {}),
    aliases: Object.freeze((row.aliases ?? []).map(cleanTitle).filter((alias) => alias && alias !== title)),
    ...extra,
  });
}

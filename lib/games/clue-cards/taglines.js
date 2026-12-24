import { cleanTitle } from "../core/movieTitles";
import { shortName } from "../core/shortNames";
import TAGLINES from "./tmdb-taglines.json";

/**
 * Tagline Trail cards, from the TMDB snapshot (scripts/tmdb-derived.mjs writes
 * tmdb-taglines.json): the line from the film's poster, with the title and the stars'
 * names blanked out. Three clues, revealed one at a time:
 *   1. the tagline
 *   2. the year and genres
 *   3. the leads, and four films to choose from (three of them well known, so an
 *      obscure answer can still be found by ruling the others out)
 *
 * Data from TMDB (https://www.themoviedb.org).
 */

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

/** The same order on every visit: the answer isn't always in one place. */
function shuffled(titles, id) {
  return titles
    .map((title, i) => ({ title, key: Math.imul(id + 1, 2654435761 + i * 40503) >>> 0 }))
    .sort((a, b) => a.key - b.key)
    .map((x) => x.title);
}

function cardOf(row) {
  const answer = cleanTitle(row.title);
  const decoys = (row.decoys ?? []).map(cleanTitle).filter(Boolean);
  if (!answer || !row.tagline || decoys.length < 3) return null;
  const leads = (row.leads ?? []).map(shortName).join(" & ");
  const options = shuffled([answer, ...decoys.slice(0, 3)], row.id);
  // Titles can carry their own punctuation ("Ee Nagaraniki Emaindi?"), so no sentence around them.
  const choice = `One of: ${options.join(" · ")}`;
  return {
    id: `tm-${row.id}`,
    answer,
    movie: [leads, row.director && `dir. ${row.director}`].filter(Boolean).join(" · "),
    year: row.year,
    clues: [
      row.tagline,
      `${row.year}${row.genres?.length ? ` · ${capitalise(row.genres.join(", "))}` : ""}.`,
      leads ? `Starring ${leads}. ${choice}` : choice,
    ],
  };
}

/** @type {import("./engine").ClueCard[]} */
export const TAGLINE_CARDS = TAGLINES.map(cardOf).filter(Boolean);

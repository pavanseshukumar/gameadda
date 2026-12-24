import { cleanTitle } from "../core/movieTitles";
import { shortName } from "../core/shortNames";
import SCENES from "./tmdb-scenes.json";

/**
 * Scene Stealer cards, from the TMDB snapshot (scripts/tmdb-derived.mjs writes
 * tmdb-scenes.json): a wide still from the film with no text on it, shown zoomed
 * right in and pulled back one step per clue:
 *   1. a tight crop of the still
 *   2. half way out, and the year
 *   3. the whole still, and the leads
 *
 * Each card carries its still's URL and the point the zoom closes in on. The clue
 * texts are the captions under the picture.
 *
 * Data from TMDB (https://www.themoviedb.org).
 */

/** TMDB's image CDN; w1280 stays sharp at the closest zoom on a phone. */
const STILL_BASE = "https://image.tmdb.org/t/p/w1280";

/** How far in each clue is zoomed (1 = the whole still). */
export const SCENE_ZOOMS = [3, 1.75, 1];

/**
 * Where the zoom closes in, as a share of the still's width and height. People in a
 * still sit near the middle or on a third, a little above centre, so the close-up
 * is usually on someone rather than on the sky.
 */
const FOCI = [
  [0.5, 0.4],
  [0.36, 0.4],
  [0.64, 0.4],
  [0.5, 0.55],
  [0.36, 0.55],
  [0.64, 0.55],
];

const wordsOf = (text) => String(text).toLowerCase().normalize("NFKD").match(/[a-z]+/g) ?? [];

/** The same close-up on every visit. */
const focusOf = (id) => FOCI[(Math.imul(id, 2654435761) >>> 0) % FOCI.length];

function cardOf(row) {
  const answer = cleanTitle(row.title);
  if (!answer || typeof row.still !== "string" || !row.still.startsWith("/")) return null;
  // A star named in the title ("Akhil", starring Akhil Akkineni) would give it away.
  const own = new Set(wordsOf(answer).filter((w) => w.length >= 3));
  const stars = (row.leads ?? []).map(shortName);
  const leads = stars.filter((name) => !wordsOf(name).some((w) => own.has(w))).join(" & ");
  return {
    id: `tm-${row.id}`,
    answer,
    movie: [stars.join(" & "), row.director && `dir. ${row.director}`].filter(Boolean).join(" · "),
    year: row.year,
    aliases: (row.aliases ?? []).map(cleanTitle).filter((alias) => alias && alias !== answer),
    still: `${STILL_BASE}${row.still}`,
    focus: focusOf(row.id),
    clues: ["Up close", `Released in ${row.year}`, leads ? `Starring ${leads}` : "The whole scene"],
  };
}

/** @type {(import("./engine").ClueCard & { aliases: string[], still: string, focus: [number, number] })[]} */
export const SCENE_CARDS = SCENES.map(cardOf).filter(Boolean);

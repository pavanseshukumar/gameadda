import GISTS from "./tmdb-gists.json";
import { fromTmdb } from "../core/tmdbGameFilm";

/**
 * The Gist — the puzzle list: Telugu films from 2000 on with a plot summary on TMDB
 * (tmdb-gists.json, written by scripts/tmdb-derived.mjs from the TMDB snapshot).
 * Every give-away word is already blanked out: the title and its other spellings,
 * the characters' names and the cast and crew's names. Summaries that read like an
 * encyclopedia entry, are too short, or need too many blanks are left out.
 *
 * @typedef {import("../core/tmdbGameFilm").GameFilm & { story: string }} GistMovie
 */

/** @type {readonly GistMovie[]} */
export const GIST_MOVIES = Object.freeze(GISTS.map((row) => fromTmdb(row, { story: row.story })).filter(Boolean));

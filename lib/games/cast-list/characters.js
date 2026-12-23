import CASTS from "./tmdb-casts.json";
import { fromTmdb } from "../core/tmdbGameFilm";

/**
 * Cast List: a Telugu film's characters, revealed one name at a time. From the
 * characters TMDB credits to the billed cast (tmdb-casts.json, written by
 * scripts/tmdb-derived.mjs from the TMDB snapshot): real names only (no "Police
 * Inspector" or "Hero's Friend"), none that repeats the title, 3–4 per film.
 *
 * Each list runs from the least telling name to the most telling (the lead last),
 * so the first name alone is hard and the last one nearly gives it away.
 */

/** Movies that have a cast list: `{ id, title, year, lead, director, music, aliases, characters }`. */
export const ROLL_CALL_MOVIES = Object.freeze(CASTS.map((row) => fromTmdb(row, { characters: Object.freeze([...row.characters]) })).filter(Boolean));

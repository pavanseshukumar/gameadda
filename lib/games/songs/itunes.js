/**
 * Song details from the iTunes snapshot (itunes-details.json, written with the song
 * list by scripts/fetch-itunes.mjs): singers, soundtrack album, cover art and a
 * 30-second preview clip. Server-only: called from `/api/songs/details`, so the
 * ~1 MB file never ships to the browser. Nothing calls iTunes while people play.
 */

import { getSongById } from "./songs";
import STORED from "./itunes-details.json";

/**
 * @typedef {Object} SongDetails
 * @property {boolean} found
 * @property {string} [artist]       singers (iTunes sometimes includes composer/lyricist)
 * @property {string} [album]
 * @property {number} [releaseYear]  iTunes' date, often a later digital release for old films
 * @property {string} [artworkUrl]   600×600 cover art
 * @property {string} [previewUrl]   30-second AAC preview
 * @property {string} [trackUrl]     Apple Music / iTunes page
 */

/** @returns {SongDetails | null} null when the id isn't one of our songs. */
export function fetchSongDetails(songId) {
  if (!getSongById(songId)) return null;
  return STORED[songId] ?? { found: false };
}

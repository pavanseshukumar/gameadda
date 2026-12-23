import ITUNES_ROWS from "./itunes-songs.json";

/**
 * Song list for the song games (Tune In, Music Director, Name the Singer, Hum It):
 * Telugu film songs from 2000 on, from a snapshot of iTunes soundtracks
 * (itunes-songs.json, written by scripts/fetch-itunes.mjs: `npm run songs`).
 * One iTunes search per Telugu film of the TMDB snapshot; only soundtrack songs with
 * a 30-second clip. The film's year and composer come from TMDB.
 *
 * Each song's clip, singers and cover art are in itunes-details.json (server only,
 * served by /api/songs/details).
 *
 * Row format: [title, movie, year, composer]. Ids are derived from title + movie,
 * the same rule the script uses for the details file.
 *
 * @typedef {Object} Song
 * @property {string} id
 * @property {string} title
 * @property {string} movie
 * @property {number} year
 * @property {string} composer
 */

export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** Spelling-insensitive key: "M.M. Keeravaani" = "M. M. Keeravani", "Mickey J Meyer" = "Mickey J. Meyer". */
const looseKey = (text) =>
  String(text ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/(.)\1+/g, "$1");

/** The name people know, where TMDB has the full or an older spelling. */
const COMPOSER_NAMES = {
  "Saluri Koteswara Rao": "Koti",
  "Vishal Chandrasekhar": "Vishal Chandrashekhar",
  "Govindh Vasantha": "Govind Vasantha",
};

const rows = Array.isArray(ITUNES_ROWS) ? ITUNES_ROWS.filter((row) => row?.[0] && row?.[1]) : [];

/** One spelling per composer (the one most of their songs use), so Music Director never offers the same person twice. */
const COMPOSER_SPELLING = (() => {
  const counts = new Map();
  for (const [, , , composer] of rows) {
    const name = COMPOSER_NAMES[composer] ?? composer;
    const key = looseKey(name);
    const spellings = counts.get(key) ?? new Map();
    spellings.set(name, (spellings.get(name) ?? 0) + 1);
    counts.set(key, spellings);
  }
  return new Map([...counts].map(([key, spellings]) => [key, [...spellings].sort((a, b) => b[1] - a[1])[0][0]]));
})();
const composerName = (name) => COMPOSER_SPELLING.get(looseKey(COMPOSER_NAMES[name] ?? name)) ?? name;

function defineSongs() {
  const seen = new Set();
  const list = [];
  for (const [title, movie, year, composer] of rows) {
    const id = slug(`${title}-${movie}`);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    list.push(Object.freeze({ id, title, movie, year, composer: composerName(composer) }));
  }
  return Object.freeze(list);
}

/** @type {readonly Song[]} */
export const SONGS = defineSongs();

const SONGS_BY_ID = new Map(SONGS.map((song) => [song.id, song]));

export function getSongById(id) {
  return SONGS_BY_ID.get(id) ?? null;
}

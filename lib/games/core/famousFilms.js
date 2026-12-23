/**
 * Well-known Telugu films (2000 on, rated by 25+ TMDB users) and the stars who
 * lead them, for games that work offline from their own bundle (Dumb Charades,
 * Head Rush). The list (tmdb-famous.json) is written by scripts/fetch-tmdb.mjs
 * with the TMDB snapshot, so it refreshes with every build.
 *
 * Hand-made lists stay first: `mergeFilms` adds only the TMDB films they don't
 * already have, matching loosely ("Baahubali" = "Bahubali: The Beginning").
 *
 * This product uses the TMDB API but is not endorsed or certified by TMDB.
 */

import FAMOUS from "./tmdb-famous.json";
import { cleanTitle, titleKey } from "./movieTitles";

/** The names people actually say, for stars TMDB lists in full. */
const SHORT_NAMES = {
  "N.T. Rama Rao Jr.": "Jr NTR",
  "Nagarjuna Akkineni": "Nagarjuna",
  "Naga Chaitanya Akkineni": "Naga Chaitanya",
  "Samantha Ruth Prabhu": "Samantha",
  "Nandamuri Balakrishna": "Balakrishna",
  "Kichcha Sudeepa": "Sudeep",
  "Priyadarshi Pullikonda": "Priyadarshi",
  "Kartikeya Gummakonda": "Kartikeya",
  "Nikhil Siddhartha": "Nikhil",
};

export const shortName = (name) => SHORT_NAMES[name] ?? name;

/** `{ id: "tm-…", title, year, lead, leads }`, best-known first. */
export const FAMOUS_FILMS = Object.freeze(
  FAMOUS.map((film) => {
    const title = cleanTitle(film.title);
    if (!title) return null;
    const leads = (film.leads ?? []).filter(Boolean).map(shortName);
    return Object.freeze({ id: `tm-${film.id}`, title, year: film.year, ...(leads[0] ? { lead: leads[0] } : {}), leads });
  }).filter(Boolean),
);

/** Spelling-insensitive key: "Baahubali" and "Bahubali" match. */
const looseKey = (text) =>
  titleKey(text)
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/(.)\1+/g, "$1");

/** A title and its part before a subtitle ("Pushpa 2 - The Rule" → "Pushpa 2"). */
const filmKeys = (title) => [title, title.split(/:|\s[-–]\s/)[0]].map(looseKey).filter((key) => key.length >= 2);

/**
 * `ownList` plus the well-known TMDB films it doesn't have, each shaped by `toEntry`.
 * @template T
 * @param {T[]} ownList
 * @param {(film: typeof FAMOUS_FILMS[number]) => T} toEntry
 */
export function mergeFilms(ownList, toEntry) {
  const seen = new Set(ownList.flatMap((film) => filmKeys(film.title)));
  const added = [];
  for (const film of FAMOUS_FILMS) {
    const keys = filmKeys(film.title);
    if (keys.some((key) => seen.has(key))) continue;
    for (const key of keys) seen.add(key);
    added.push(toEntry(film));
  }
  return [...ownList, ...added];
}

/** Stars billed in the top two of at least `minFilms` well-known films, busiest first. */
export function famousStars(minFilms = 2) {
  const counts = new Map();
  for (const film of FAMOUS_FILMS) for (const name of film.leads) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].filter(([, n]) => n >= minFilms).sort((a, b) => b[1] - a[1]).map(([name]) => name);
}

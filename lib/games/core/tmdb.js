/**
 * Server-only: the Telugu movie snapshot from TMDB (https://www.themoviedb.org),
 * shared by the movie games' API routes (Poster Puzzle, Hot & Cold and the games
 * built on its pool, Jumble Rumble and the games built on its pool).
 *
 * The snapshot (tmdb-telugu.json) is refreshed by scripts/fetch-tmdb.mjs before every
 * build, so no TMDB request happens while people play. Each film:
 *
 *   { id, title, date: "2006-08-09", votes, poster?: "/path.jpg", aliases?: string[],
 *     genres?: string[], cast?: personId[] (billing order), directors?: personId[],
 *     composers?: personId[], stills?: "/path.jpg"[] (wide images with no text on them) }
 *
 * `votes` (how many TMDB users rated it) is the fame measure: the games keep their
 * secrets to films enough people have seen.
 *
 * This product uses the TMDB API but is not endorsed or certified by TMDB.
 */

import snapshot from "./tmdb-telugu.json";

/** TMDB's image CDN. Browsers load posters straight from it. */
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p/";

/** "tm-31626": the id the games use for a TMDB film. */
export const tmdbMovieId = (id) => `tm-${id}`;

/** The full poster URL at `size` (w92 … w780, original), or null. */
export function posterUrl(path, size = "w500") {
  return typeof path === "string" && path.startsWith("/") ? `${TMDB_IMAGE_BASE}${size}${path}` : null;
}

/** Release year from "2006-08-09", or null. */
export function yearOf(movie) {
  const year = Number.parseInt(String(movie?.date ?? "").slice(0, 4), 10);
  return Number.isFinite(year) ? year : null;
}

/** All films in the snapshot, best-known first. */
export function tmdbMovies() {
  if (!Array.isArray(snapshot?.movies) || snapshot.movies.length === 0) throw new Error("The TMDB snapshot has no films");
  return snapshot.movies;
}

/** person id → name, for everyone the films mention. */
export function tmdbPeople() {
  return snapshot?.people ?? {};
}

/** Names for `ids`, in order (unknown ids skipped). */
export function namesOf(ids) {
  const people = tmdbPeople();
  return (ids ?? []).map((id) => people[id]).filter(Boolean);
}

/** "A & B" from the first `max` names. */
export const joinFirst = (names, max = 2) => (names ?? []).slice(0, max).join(" & ");

/** The date the snapshot was taken ("2026-12-23"). */
export const TMDB_FETCHED_AT = snapshot?.fetchedAt ?? null;

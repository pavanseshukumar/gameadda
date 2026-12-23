import { MOVIES } from "./movies";

/**
 * The movie pool for Jumble Rumble, Release Ladder and Fill the Film: every playable
 * film of the TMDB snapshot, shipped with the app (see movies.js), so it never waits
 * on the network. Kept as a promise so the games' loading code stays the same.
 *
 * @typedef {{ movies: readonly import("./movies").Movie[], source: "bundled" }} MoviePool
 */

/** @returns {Promise<MoviePool>} */
export function loadMoviePool() {
  return Promise.resolve({ movies: MOVIES, source: "bundled" });
}

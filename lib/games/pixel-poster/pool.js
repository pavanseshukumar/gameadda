import { filmsIn } from "../core/popularFilms";
import { drawWithoutRepeat } from "../core/random";

/**
 * Client-side loaders for Poster Puzzle.
 *
 *  - `loadPosterPool()`: Telugu films from `/api/pixel-poster/movies` (shared request),
 *    each with its TMDB poster URL.
 *  - `drawPosterMovie()`: picks an unplayed film and preloads its poster, skipping
 *    films whose image won't load.
 *
 * There's no offline list: without the network there are no posters to show.
 *
 * @typedef {{ movies: import("../core/movieTitles").PosterMovie[], source: "online" | "unavailable" }} PosterPool
 */

/** @type {Promise<PosterPool> | null} */
let pending = null;

/** @returns {Promise<PosterPool>} */
export function loadPosterPool() {
  pending ??= fetch("/api/pixel-poster/movies", { signal: AbortSignal.timeout(30_000) })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => {
      const movies = Array.isArray(data?.movies) ? data.movies.filter((m) => typeof m?.poster === "string") : [];
      if (movies.length === 0) throw new Error("No movies");
      return { movies: Object.freeze(movies), source: "online" };
    })
    .catch(() => {
      pending = null; // try again next time
      return { movies: [], source: "unavailable" };
    });
  return pending;
}

/** Films whose poster failed to load, skipped for the rest of the session. */
const noPoster = new Set();

/** Resolves once the browser has the image cached (so the first frame isn't blank). */
function preloadImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = "async";
    const timer = setTimeout(() => reject(new Error("Poster image timed out")), 12_000);
    img.onload = () => {
      clearTimeout(timer);
      resolve(url);
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error("Poster image failed to load"));
    };
    img.src = url;
  });
}

const MAX_TRIES = 6;

/**
 * Draw the next movie (with its poster loaded) for a round.
 *
 * @param {{ usedMovieIds: string[], films: "popular" | "all", avoidId?: string | null }} state
 * @returns {Promise<{ movie: import("../core/movieTitles").PosterMovie, recycled: boolean } | null>}
 *   null when no poster could be loaded (offline, or the image CDN is down).
 */
export async function drawPosterMovie({ usedMovieIds, films, avoidId = null }) {
  const { movies } = await loadPosterPool();
  let recycledAny = false;

  for (let attempt = 0; attempt < MAX_TRIES; attempt += 1) {
    const ids = filmsIn(films, movies).filter((m) => !noPoster.has(m.id)).map((m) => m.id);
    if (ids.length === 0) return null;
    const draw = drawWithoutRepeat(ids, usedMovieIds, Math.random(), avoidId);
    recycledAny ||= draw.recycled;
    const movie = movies.find((m) => m.id === draw.id);
    try {
      await preloadImage(movie.poster);
      return { movie, recycled: recycledAny };
    } catch {
      noPoster.add(movie.id); // a broken image: try a different film
    }
  }
  return null;
}

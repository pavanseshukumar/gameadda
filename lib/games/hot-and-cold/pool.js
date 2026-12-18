import { drawWithoutRepeat } from "../core/random";
import { titleKey } from "../core/movieTitles";
import { buildWeights, prepareSecret } from "./temperature";

/**
 * Client-side pool for Hot & Cold: every guessable Telugu film from
 * `/api/hot-and-cold/movies`, rarity weights, the secret-eligible subset and
 * a title search for the guess box. One shared request per tab.
 *
 * @typedef {{
 *   source: "online" | "unavailable",
 *   movies: object[],
 *   people: Record<string, string>,
 *   byId: Map<string, object>,
 *   weights: ReturnType<typeof buildWeights>,
 *   secretIds: string[],
 * }} HotColdPool
 */

/** Secrets are films people will know: 2000 onwards, well covered, with a director and cast. */
const SECRET_MIN_YEAR = 2000;
const SECRET_MIN_LINKS = 4;
const SECRET_MIN_CAST = 2;

function isSecretCandidate(movie) {
  return (
    movie.year >= SECRET_MIN_YEAR &&
    movie.links >= SECRET_MIN_LINKS &&
    (movie.d?.length ?? 0) > 0 &&
    (movie.c?.length ?? 0) >= SECRET_MIN_CAST
  );
}

const EMPTY = Object.freeze({ source: "unavailable", movies: [], people: {}, byId: new Map(), weights: null, secretIds: [] });

/** @type {Promise<HotColdPool> | null} */
let pending = null;

/** Screens waiting for the pool (see `onPoolLoaded`). */
const listeners = new Set();

/**
 * Call `listener(pool)` whenever the pool finishes loading. A screen whose first
 * request failed still gets the list when a later request (a retry, or the one a
 * round start makes) succeeds. Returns an unsubscribe function.
 */
export function onPoolLoaded(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** @returns {Promise<HotColdPool>} */
export function loadHotColdPool() {
  pending ??= fetch("/api/hot-and-cold/movies", { signal: AbortSignal.timeout(60_000) })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => {
      const movies = Array.isArray(data?.movies) ? data.movies : [];
      const secretIds = movies.filter(isSecretCandidate).map((m) => m.id);
      if (secretIds.length === 0) throw new Error("No movies");
      // Search keys computed once: the title and any alternative spellings.
      for (const movie of movies) movie.keys = [movie.title, ...(movie.aliases ?? [])].map(titleKey);
      const pool = {
        source: "online",
        movies,
        people: data.people ?? {},
        byId: new Map(movies.map((m) => [m.id, m])),
        weights: buildWeights(movies),
        secretIds,
      };
      for (const listener of listeners) listener(pool);
      return pool;
    })
    .catch(() => {
      pending = null; // try again next time
      return EMPTY;
    });
  return pending;
}

/** @type {Promise<Billing | null> | null} */
let billingPending = null;

/**
 * Billing for the well-known films (`/api/hot-and-cold/billing`): each film's
 * first-billed cast and whether it's a Telugu film first. null when it can't be
 * loaded (tried again next time).
 *
 * @typedef {{ films: Record<string, { cast: string[], telugu: boolean }> }} Billing
 * @returns {Promise<Billing | null>}
 */
export function loadFilmBilling() {
  billingPending ??= fetch("/api/hot-and-cold/billing", { signal: AbortSignal.timeout(60_000) })
    .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
    .then((data) => {
      if (!data?.films || Object.keys(data.films).length === 0) throw new Error("No billing");
      return data;
    })
    .catch(() => {
      billingPending = null;
      return null;
    });
  return billingPending;
}

/**
 * Billing if it arrives within `ms` (a round start shouldn't hang on it), else null.
 * Keeps loading in the background for the next round.
 */
export function filmBillingWithin(ms = 10_000) {
  let timer;
  const timeout = new Promise((resolve) => {
    timer = setTimeout(() => resolve(null), ms);
  });
  return Promise.race([loadFilmBilling(), timeout]).finally(() => clearTimeout(timer));
}

/** False for a film billed as Tamil, Hindi… first (it only lists Telugu too). True when unknown. */
export function isTeluguFirst(billing, id) {
  return billing?.films?.[id]?.telugu !== false;
}

/**
 * Draw a secret for the next round.
 * @returns {Promise<{ secret: object, recycled: boolean } | null>} null when the pool couldn't load.
 */
export async function drawSecret({ usedSecretIds, avoidId = null }) {
  const [pool, billing] = await Promise.all([loadHotColdPool(), filmBillingWithin()]);
  const telugu = pool.secretIds.filter((id) => isTeluguFirst(billing, id));
  const ids = telugu.length ? telugu : pool.secretIds;
  if (ids.length === 0) return null;
  const draw = drawWithoutRepeat(ids, usedSecretIds, Math.random(), avoidId);
  const movie = pool.byId.get(draw.id);
  return { secret: prepareSecret(movie, pool.people, pool.weights, await fetchCastOrder(movie.id)), recycled: draw.recycled };
}

/** Billing order for the "Starring" hint; empty (fall back to a guess) if the lookup fails. */
export async function fetchCastOrder(id) {
  try {
    const res = await fetch(`/api/hot-and-cold/cast?id=${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(8_000) });
    const body = res.ok ? await res.json() : null;
    return Array.isArray(body?.cast) ? body.cast : [];
  } catch {
    return [];
  }
}

/**
 * Up to `limit` films matching typed text: exact title first, then titles
 * starting with it, then anywhere inside; better-known films first within each.
 */
export function searchMovies(pool, text, limit = 6) {
  const query = titleKey(text);
  if (!pool || query.length < 2) return [];
  const ranked = [];
  for (const movie of pool.movies) {
    let rank = 3;
    for (const key of movie.keys) {
      if (key === query) rank = Math.min(rank, 0);
      else if (key.startsWith(query)) rank = Math.min(rank, 1);
      else if (key.includes(query)) rank = Math.min(rank, 2);
    }
    if (rank < 3) ranked.push({ movie, rank });
  }
  ranked.sort((a, b) => a.rank - b.rank || b.movie.links - a.movie.links || (b.movie.year ?? 0) - (a.movie.year ?? 0));
  return ranked.slice(0, limit).map((r) => r.movie);
}

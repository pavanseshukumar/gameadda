import { drawWithoutRepeat } from "../core/random";
import { titleKey } from "../core/movieTitles";
import { fetchCastOrder, filmBillingWithin, isTeluguFirst, loadHotColdPool } from "../hot-and-cold/pool";
import { prepareSecret, toGuessMovie } from "../hot-and-cold/temperature";
import { MODES, minCastFor } from "./engine";
import { shuffle } from "../core/shuffle";

/**
 * Secrets for Star Trio and Director's Cut, drawn from the same Telugu movie pool as
 * Hot & Cold (`/api/hot-and-cold/movies`: well-known films from 2000 on, with cast,
 * director, music and genre).
 */

/** Actors this prolific are character actors; they go to the back of the star list. */
const CHARACTER_ACTOR_FILMS = 120;
/** Star Trio's names are drawn at random from this many top-billed leads first. */
const LEAD_POOL = 4;

/**
 * The cast in the order names are revealed: billing order first (the leads), then
 * the busiest remaining actors, character actors last.
 */
export function orderStars(cast, castOrder = []) {
  const billed = castOrder.map((id) => cast.find((p) => p.id === id)).filter(Boolean);
  const rest = cast
    .filter((p) => !billed.includes(p))
    .sort((a, b) => (a.films >= CHARACTER_ACTOR_FILMS) - (b.films >= CHARACTER_ACTOR_FILMS) || b.films - a.films);
  return [...billed, ...rest].map(({ id, name }) => ({ id, name }));
}

/** prepareSecret's output plus the ordered `stars`. */
export function prepareStarSecret(movie, people, weights, castOrder = []) {
  const secret = prepareSecret(movie, people, weights, castOrder);
  return { ...secret, stars: orderStars(secret.cast, castOrder) };
}

/**
 * Draw a secret with enough cast for `mode`.
 * @returns {Promise<{ secret: object, recycled: boolean } | null>} null when the pool couldn't load.
 */
export async function drawStarSecret({ mode, usedSecretIds, avoidId = null }) {
  const [pool, billing] = await Promise.all([loadHotColdPool(), filmBillingWithin()]);
  const minCast = minCastFor(mode);
  const ids = pool.secretIds.filter((id) => {
    const movie = pool.byId.get(id);
    // Telugu films only: not a Tamil or Hindi film that merely lists Telugu too.
    if (!isTeluguFirst(billing, id)) return false;
    return Object.keys(pool.people).length === 0 || (movie.c ?? []).filter((c) => pool.people[c]).length >= minCast;
  });
  if (ids.length === 0) return null;
  const draw = drawWithoutRepeat(ids, usedSecretIds, Math.random(), avoidId);
  const movie = pool.byId.get(draw.id);
  // Billing order: the film's own lookup, else the bulk billing list.
  const fetched = await fetchCastOrder(movie.id);
  const castOrder = fetched.length ? fetched : (billing?.films?.[movie.id]?.cast ?? []);
  const secret = prepareStarSecret(movie, pool.people, pool.weights, castOrder);
  // Star Trio: the names come in a random order, but the first ones are always
  // leads (drawn from the top of the billing), so they point at the film; the
  // rest of the cast follows, shuffled. Without billing, the busiest actors lead.
  if (MODES[mode].randomStars) {
    const leads = secret.stars.slice(0, LEAD_POOL);
    secret.stars = [...shuffle(leads, Math.random()), ...shuffle(secret.stars.slice(LEAD_POOL), Math.random())];
  }
  return { secret, recycled: draw.recycled };
}

/**
 * The pool movie a typed guess names, for a temperature reading: an exact title
 * (or alternative spelling) match, best-known film first. null when there's none.
 */
export function findPoolMovie(pool, text) {
  const key = titleKey(text);
  if (!pool?.movies?.length || key.length < 2) return null;
  let best = null;
  for (const movie of pool.movies) {
    if (!movie.keys?.includes(key)) continue;
    if (!best || movie.links > best.links) best = movie;
  }
  return best ? toGuessMovie(best) : null;
}

/** Titles starting with (or containing) what's typed, for the tap-to-guess strip. */
export function suggestTitles(pool, text, limit = 4) {
  const key = titleKey(text);
  if (!pool?.movies?.length || key.length < 2) return [];
  const ranked = [];
  for (const movie of pool.movies) {
    let rank = 3;
    for (const k of movie.keys ?? []) {
      if (k === key) rank = Math.min(rank, 0);
      else if (k.startsWith(key)) rank = Math.min(rank, 1);
      else if (k.includes(key)) rank = Math.min(rank, 2);
    }
    if (rank < 3) ranked.push({ movie, rank });
  }
  ranked.sort((a, b) => a.rank - b.rank || b.movie.links - a.movie.links);
  const seen = new Set();
  const out = [];
  for (const { movie } of ranked) {
    if (seen.has(movie.title)) continue;
    seen.add(movie.title);
    out.push(movie);
    if (out.length >= limit) break;
  }
  return out;
}

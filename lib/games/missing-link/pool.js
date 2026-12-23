import { loadHotColdPool } from "../hot-and-cold/pool";
import { drawWithoutRepeat } from "../core/random";
import { nameKey } from "./engine";

/**
 * Missing Link puzzles, built from Hot & Cold's Telugu movie pool
 * (`/api/hot-and-cold/movies`). A link is a person (actor, director or music
 * director) shared by at least three well-known films from 2000 on.
 */

const MIN_YEAR = 2000;
/** Films rated by at least this many TMDB users: ones players will know. */
const MIN_VOTES = 10;
/** Actors in this many films are character actors: fun links, but kept to a few. */
const CHARACTER_ACTOR_FILMS = 120;
const ROLE_KEYS = [
  ["d", "director"],
  ["m", "music"],
  ["c", "cast"],
];

/**
 * An actor links a film only when billed this high: TMDB lists a dozen names per
 * film, down to bit parts, and a puzzle about a minor supporting actor isn't fun.
 */
const LINK_TOP_BILLED = 4;

const known = (movie) => (movie.year ?? 0) >= MIN_YEAR && (movie.votes ?? 0) >= MIN_VOTES;

/** person id → { role, films: movie[] } for everyone in ≥ 3 known films (one role each: their first). */
export function buildLinkIndex(movies, people) {
  const index = new Map();
  for (const movie of movies) {
    if (!known(movie)) continue;
    for (const [key, role] of ROLE_KEYS) {
      const ids = key === "c" ? (movie.c ?? []).slice(0, LINK_TOP_BILLED) : (movie[key] ?? []);
      for (const id of ids) {
        if (!people[id]) continue;
        const entry = index.get(`${role}:${id}`) ?? { id, role, films: [] };
        if (!entry.films.includes(movie)) entry.films.push(movie);
        index.set(`${role}:${id}`, entry);
      }
    }
  }
  for (const [key, entry] of index) if (entry.films.length < 3) index.delete(key);
  return index;
}

const film = (movie) => ({ id: movie.id, title: movie.title, ...(movie.year ? { year: movie.year } : {}) });

/** Everyone the films all share, in any role (the link first). */
function sharedPeople(films, people, link) {
  const out = [link];
  for (const [key, role] of ROLE_KEYS) {
    const common = (films[0][key] ?? []).filter((id) => people[id] && films.every((m) => (m[key] ?? []).includes(id)));
    for (const id of common) if (!out.some((p) => p.id === id)) out.push({ id, name: people[id], role });
  }
  return out;
}

/** Shuffle with a seeded-enough generator from Math.random (client side). */
function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * One puzzle around `entry`: three of its best-known films (shuffled from the top
 * few), a fourth for the clue, and three decoy names in the same role.
 */
export function buildPuzzle(entry, index, people, random = Math.random) {
  const ranked = [...entry.films].sort((a, b) => b.votes - a.votes);
  const films = shuffle(ranked.slice(0, Math.min(ranked.length, 7)), random).slice(0, 3);
  const fourth = ranked.find((m) => !films.includes(m)) ?? null;
  const link = { id: entry.id, name: people[entry.id], role: entry.role };
  const answers = sharedPeople(films, people, link);
  const answerKeys = new Set(answers.map((p) => nameKey(p.name)));
  const decoys = shuffle(
    [...index.values()].filter((e) => e.role === entry.role && !answerKeys.has(nameKey(people[e.id]))),
    random,
  )
    .slice(0, 3)
    .map((e) => people[e.id]);
  return {
    id: `${entry.role}:${entry.id}`,
    films: films.map(film),
    link,
    answers,
    fourth: fourth ? film(fourth) : null,
    choices: shuffle([link.name, ...decoys], random),
  };
}

let cached = null;

/** The link index for the loaded pool (built once). */
async function loadLinks() {
  const pool = await loadHotColdPool();
  if (pool.source !== "online") return null;
  if (cached?.pool !== pool) {
    const index = buildLinkIndex(pool.movies, pool.people);
    const counts = pool.weights?.castCounts ?? new Map();
    // Mostly stars, directors and composers; a few busy character actors for fun.
    const ids = [...index.keys()].filter((key) => {
      const entry = index.get(key);
      return entry.role !== "cast" || (counts.get(entry.id) ?? 0) < CHARACTER_ACTOR_FILMS || entry.films.length >= 6;
    });
    cached = { pool, index, ids };
  }
  return cached;
}

/** @returns {Promise<{ puzzle: object, recycled: boolean } | null>} null when the pool couldn't load. */
export async function drawLinkPuzzle({ usedLinkIds, avoidId = null }) {
  const links = await loadLinks();
  if (!links || links.ids.length === 0) return null;
  const draw = drawWithoutRepeat(links.ids, usedLinkIds, Math.random(), avoidId);
  return { puzzle: buildPuzzle(links.index.get(draw.id), links.index, links.pool.people), recycled: draw.recycled };
}

/** People whose name (or a word of it) starts with what's typed, busiest first. */
export function suggestPeople(pool, text, limit = 4) {
  const typed = nameKey(text);
  if (!pool?.people || typed.length < 2) return [];
  const counts = pool.weights?.castCounts ?? new Map();
  const seen = new Set();
  const hits = [];
  for (const [id, name] of Object.entries(pool.people)) {
    const words = String(name).split(/[\s.]+/).map(nameKey).filter(Boolean);
    const full = nameKey(name);
    if (!full.startsWith(typed) && !words.some((w) => w.startsWith(typed))) continue;
    if (seen.has(full)) continue;
    seen.add(full);
    hits.push({ id, name, rank: (full.startsWith(typed) ? 0 : 1) * 1e6 - (counts.get(id) ?? 0) });
  }
  return hits.sort((a, b) => a.rank - b.rank).slice(0, limit);
}

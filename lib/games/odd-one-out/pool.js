import { loadHotColdPool } from "../hot-and-cold/pool";
import { filmsIn, pickFilmSet } from "../core/popularFilms";
import { drawWithoutRepeat } from "../core/random";
import { buildLinkIndex } from "../missing-link/pool";

/**
 * Odd One Out puzzles, built from Missing Link's link index: three
 * Telugu films that share a person (director, music director or a lead actor)
 * and a fourth that doesn't.
 *
 * The odd film must be the only answer: no three of the four films other than the
 * linked three may share anyone at all (any director, composer or cast member, bit
 * parts included). When it can, the odd film shares someone with one of the three,
 * so it doesn't stick out for the wrong reason.
 */

/** How many odd-film candidates to look at before settling for one without a red herring. */
const SCAN = 60;
const ROLE_KEYS = ["d", "m", "c"];

/** Shuffle with Math.random (client side). */
function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const peopleOf = (movie) => new Set(ROLE_KEYS.flatMap((key) => movie[key] ?? []));

/** True when every film in `films` has someone in common (in any role). */
function shareAnyone(films) {
  const [first, ...rest] = films.map(peopleOf);
  for (const id of first) if (rest.every((set) => set.has(id))) return true;
  return false;
}

/** People the three films all share in the role that makes a link (the link first). */
function sharedLinks(films, entry, index) {
  const out = [];
  for (const other of index.values()) {
    if (films.every((m) => other.films.includes(m))) out.push(other);
  }
  return [entry, ...out.filter((e) => e !== entry)];
}

const film = (movie) => ({ id: movie.id, title: movie.title, ...(movie.year ? { year: movie.year } : {}) });
const linkOf = (entry, people) => ({ id: entry.id, name: people[entry.id], role: entry.role });

/**
 * One puzzle around `entry`, or null when no clean odd film turns up.
 *
 * @returns {{ id: string, films: object[], oddId: string, link: object, answers: object[], choices: object[] } | null}
 */
export function buildOddPuzzle(entry, index, candidates, people, random = Math.random) {
  const ranked = [...entry.films].sort((a, b) => b.votes - a.votes);
  const trio = shuffle(ranked.slice(0, Math.min(ranked.length, 7)), random).slice(0, 3);
  const linked = new Set(entry.films);
  const pairs = [
    [trio[0], trio[1]],
    [trio[0], trio[2]],
    [trio[1], trio[2]],
  ];

  let odd = null;
  let fallback = null;
  let scanned = 0;
  for (const movie of shuffle(candidates, random)) {
    if (linked.has(movie) || trio.some((m) => m.title === movie.title)) continue;
    if (pairs.some((pair) => shareAnyone([movie, ...pair]))) continue;
    // A red herring: the odd film shares someone with exactly one of the three.
    const herrings = trio.filter((m) => shareAnyone([movie, m])).length;
    if (herrings === 1) {
      odd = movie;
      break;
    }
    fallback ??= movie;
    if (++scanned >= SCAN) break;
  }
  odd ??= fallback;
  if (!odd) return null;

  const answers = sharedLinks(trio, entry, index).map((e) => linkOf(e, people));
  const answerIds = new Set(answers.map((p) => p.id));
  // Decoys: people from other links, none of whom all three films share; one in the
  // same role as the link so the role alone doesn't give it away.
  const others = shuffle(
    [...index.values()].filter((e) => !answerIds.has(e.id) && people[e.id] && !trio.every((m) => peopleOf(m).has(e.id))),
    random,
  );
  const sameRole = others.find((e) => e.role === entry.role);
  const decoys = [sameRole, ...others.filter((e) => e !== sameRole && e.role !== entry.role)].filter(Boolean).slice(0, 3);
  if (decoys.length < 3) return null;

  return {
    id: `${entry.role}:${entry.id}`,
    films: shuffle([...trio, odd], random).map(film),
    oddId: odd.id,
    link: linkOf(entry, people),
    answers,
    choices: shuffle([linkOf(entry, people), ...decoys.map((e) => linkOf(e, people))], random),
  };
}

/** One per film set. */
const cached = {};

/** The link index and the odd-film candidates for the loaded pool's popular films, or all of them (each built once). */
async function loadLinks(films) {
  const pool = await loadHotColdPool();
  if (pool.source !== "online") return null;
  const set = pickFilmSet(films);
  if (cached[set]?.pool !== pool) {
    const movies = filmsIn(set, pool.movies);
    const index = buildLinkIndex(movies, pool.people);
    // Every film in the pool is a Telugu original (TMDB's original language).
    const candidates = movies.filter((m) => (m.d?.length ?? 0) > 0);
    cached[set] = { pool, index, candidates, ids: [...index.keys()] };
  }
  return cached[set];
}

/** @returns {Promise<{ puzzle: object, recycled: boolean } | null>} null when the pool couldn't load. */
export async function drawOddPuzzle({ usedLinkIds, films, avoidId = null }) {
  const links = await loadLinks(films);
  if (!links || links.ids.length === 0) return null;
  let used = usedLinkIds;
  // A link can fail to give a clean puzzle; try a few before giving up.
  for (let attempt = 0; attempt < 8; attempt++) {
    const draw = drawWithoutRepeat(links.ids, used, Math.random(), avoidId);
    const puzzle = buildOddPuzzle(links.index.get(draw.id), links.index, links.candidates, links.pool.people);
    if (puzzle) return { puzzle, recycled: draw.recycled };
    used = draw.usedIds;
  }
  return null;
}

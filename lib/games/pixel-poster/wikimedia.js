/**
 * Server-only data sources for Poster Puzzle (both free, no API key):
 *
 *  - Wikidata (https://query.wikidata.org): Telugu films with an English
 *    Wikipedia article, their year, some cast, director, composer and alternative English spellings.
 *  - English Wikipedia (https://en.wikipedia.org/w/api.php, PageImages): the
 *    article's lead image, which for films is nearly always the theatrical poster.
 *
 * Posters are looked up one movie at a time (one request per round) rather than
 * all at once, because Wikipedia rate-limits bulk lookups. Both are cached for days.
 *
 * Wikimedia rejects automated clients that don't identify themselves: the shared
 * User-Agent (core/wikidata.js) carries a contact (WIKIMEDIA_CONTACT, else the site URL).
 *
 * The film query only asks for titles, years, articles and aliases; cast, director
 * and composer come from their own small queries in parallel, because one big join
 * makes Wikidata multiply them per film and time out.
 */

import { cacheLife } from "next/cache";
import { cleanTitle, titleKey } from "../core/movieTitles";
import { WIKI_USER_AGENT, crewByFilm, joinFirst, qidOf, sparql, teluguFilms } from "../core/wikidata";

const USER_AGENT = WIKI_USER_AGENT;
const WIKIPEDIA_API = "https://en.wikipedia.org/w/api.php";
const MIN_SITELINKS = 4;
/** Films released in or after this year (ones with no known release date are left out). */
export const MIN_YEAR = 2000;
const POSTER_WIDTH = 480;

const FILMS = teluguFilms(MIN_SITELINKS);
const QUERY = `
SELECT ?film ?title ?article (MIN(?date) AS ?released)
  (GROUP_CONCAT(DISTINCT ?alias; separator="|") AS ?aliases) WHERE {
  ${FILMS}
  ?film rdfs:label ?title . FILTER(LANG(?title) = "en")
  ?article schema:about ?film ; schema:isPartOf <https://en.wikipedia.org/> .
  OPTIONAL { ?film wdt:P577 ?date }
  OPTIONAL { ?film skos:altLabel ?alias . FILTER(LANG(?alias) = "en") }
} GROUP BY ?film ?title ?article`;

/**
 * Telugu films that have an English Wikipedia article. Throws on failure (not cached).
 * @returns {Promise<import("../core/movieTitles").PosterMovie[]>}
 */
export async function fetchPosterMovies() {
  "use cache";
  cacheLife("days");

  const [rows, crew] = await Promise.all([sparql(QUERY), crewByFilm(FILMS, { timeoutMs: 15_000 })]);
  const seen = new Set();
  const movies = [];
  for (const row of rows) {
    const movie = toMovie(row, crew);
    // Recent films only: their posters are what today's players have actually seen.
    if (!movie || seen.has(movie.id) || !(movie.year >= MIN_YEAR)) continue;
    seen.add(movie.id);
    movies.push(movie);
  }
  if (movies.length === 0) throw new Error("Wikidata returned no playable movies");
  return movies;
}

function toMovie(row, crew) {
  const qid = qidOf(row.film?.value);
  const title = cleanTitle(row.title?.value);
  const article = decodeURIComponent(row.article?.value?.split("/wiki/")[1] ?? "").replace(/_/g, " ");
  if (!qid || !title || !article) return null;

  // Other English spellings, plus the article name ("Julayi" for "Julai").
  const keys = new Set([titleKey(title)]);
  const aliases = [];
  for (const raw of [...(row.aliases?.value ?? "").split("|"), article]) {
    const alias = cleanTitle(raw);
    const key = titleKey(alias);
    if (!alias || keys.has(key)) continue;
    keys.add(key);
    aliases.push(alias);
  }

  const year = Number.parseInt(row.released?.value?.slice(0, 4) ?? "", 10);
  const movie = { id: `wd-${qid}`, title, article };
  if (aliases.length) movie.aliases = aliases.slice(0, 6);
  if (Number.isFinite(year)) movie.year = year;
  // Wikidata keeps cast unordered, so this is "featuring", not strictly the lead.
  const lead = joinFirst(crew.cast.get(qid));
  const director = joinFirst(crew.directors.get(qid));
  const music = joinFirst(crew.composers.get(qid));
  if (lead) movie.lead = lead;
  if (director) movie.director = director;
  if (music) movie.music = music;
  return movie;
}

/**
 * The poster (lead image) of an English Wikipedia article, or null when it has none.
 * Throws on network/rate-limit errors, which aren't cached.
 *
 * @returns {Promise<{ url: string, width: number, height: number } | null>}
 */
export async function fetchPoster(article) {
  "use cache";
  cacheLife("days");

  const params = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    redirects: "1",
    prop: "pageimages",
    piprop: "thumbnail",
    pithumbsize: String(POSTER_WIDTH),
    // Film posters are non-free images, which PageImages skips unless asked.
    pilicense: "any",
    titles: article,
  });
  const res = await fetch(`${WIKIPEDIA_API}?${params}`, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(8_000),
  });
  if (!res.ok) throw new Error(`Wikipedia responded ${res.status}`);

  const thumb = (await res.json())?.query?.pages?.[0]?.thumbnail;
  if (!thumb?.source) return null;
  const url = new URL(thumb.source);
  if (url.hostname !== "upload.wikimedia.org") return null;
  url.search = "";
  return { url: url.toString(), width: thumb.width, height: thumb.height };
}

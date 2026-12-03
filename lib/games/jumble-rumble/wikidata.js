import { cacheLife } from "next/cache";
import { crewByFilm, joinFirst, qidOf, sparql, teluguFilms } from "../core/wikidata";
import { cleanTitle, mergeMovies } from "./movies";

/**
 * Telugu films from Wikidata (free, no API key): https://query.wikidata.org
 *
 * Films whose original language is Telugu (Q8097) with an English label.
 * `sitelinks` (how many Wikipedias cover the film) is a rough fame filter,
 * so the random picks are movies people have heard of.
 *
 * One light query for the films (title, year), then cast, director and composer
 * in their own small queries, in parallel: joining them all in one query makes
 * Wikidata multiply them per film and time out (see core/wikidata.js).
 */
const MIN_SITELINKS = 4;
const FILMS = teluguFilms(MIN_SITELINKS);
const QUERY = `
SELECT ?film ?title (MIN(?date) AS ?released) WHERE {
  ${FILMS}
  ?film rdfs:label ?title . FILTER(LANG(?title) = "en")
  OPTIONAL { ?film wdt:P577 ?date }
} GROUP BY ?film ?title`;

/**
 * Fetch and normalise the pool. Cached on the server for a day, so Wikidata
 * sees about one burst of requests per day. Throws on failure, which isn't cached.
 *
 * @returns {Promise<import("./movies").Movie[]>}
 */
export async function fetchTollywoodMovies() {
  "use cache";
  cacheLife("days");

  const [rows, crew] = await Promise.all([sparql(QUERY), crewByFilm(FILMS, { timeoutMs: 15_000 })]);
  const movies = rows.map((row) => toMovie(row, crew)).filter(Boolean);
  if (movies.length === 0) throw new Error("Wikidata returned no playable movies");
  return mergeMovies(movies);
}

function toMovie(row, crew) {
  const qid = qidOf(row.film?.value);
  const title = cleanTitle(row.title?.value);
  if (!qid || !title) return null;

  const year = Number.parseInt(row.released?.value?.slice(0, 4) ?? "", 10);
  const movie = { id: `wd-${qid}`, title };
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

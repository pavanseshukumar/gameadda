/**
 * Server-only: Telugu films and the people behind them, from Wikidata
 * (https://query.wikidata.org, free, no API key). Hot & Cold scores how close a
 * guess is to the secret movie from these links.
 *
 * Five small queries (films, cast, directors, composers, genres) instead of one
 * big join, which would multiply every film's cast by its genres and time out.
 * Cached for days, so Wikidata sees about one burst of requests a day.
 *
 * Response shape (compact, ~250 KB):
 *   people: { [qid]: name }                 directors, cast and composers
 *   movies: [{ id, title, year?, aliases?, links, d?, c?, m?, g? }]
 *     d / c / m: director, cast and composer qids; g: genre names; links: Wikipedia count
 */

import { cacheLife } from "next/cache";
import { cleanTitle, titleKey } from "../core/movieTitles";
import { WIKI_USER_AGENT } from "../core/wikidata";

const ENDPOINT = "https://query.wikidata.org/sparql";
// Wikimedia rejects automated clients that don't say how to reach them (see core/wikidata.js).
const USER_AGENT = WIKI_USER_AGENT;
/** Guessable films: anything with at least this many Wikipedia language editions. */
const MIN_SITELINKS = 2;
const FILMS = `?film wdt:P364 wd:Q8097 ; wdt:P31 wd:Q11424 ; wikibase:sitelinks ?links . FILTER(?links >= ${MIN_SITELINKS})`;

const QUERIES = {
  films: `SELECT ?film ?title ?links (MIN(?date) AS ?released) (GROUP_CONCAT(DISTINCT ?alias; separator="|") AS ?aliases) WHERE {
    ${FILMS}
    ?film rdfs:label ?title . FILTER(LANG(?title) = "en")
    OPTIONAL { ?film wdt:P577 ?date }
    OPTIONAL { ?film skos:altLabel ?alias . FILTER(LANG(?alias) = "en") }
  } GROUP BY ?film ?title ?links`,
  ...Object.fromEntries(
    [
      ["c", "P161"],
      ["d", "P57"],
      ["m", "P86"],
      ["g", "P136"],
    ].map(([key, prop]) => [
      key,
      `SELECT ?film ?p ?name WHERE { ${FILMS} ?film wdt:${prop} ?p . ?p rdfs:label ?name . FILTER(LANG(?name) = "en") }`,
    ]),
  ),
};

const qid = (uri) => String(uri ?? "").split("/").pop();

async function runQuery(query) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/sparql-results+json",
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": USER_AGENT,
    },
    body: `query=${encodeURIComponent(query)}`,
    signal: AbortSignal.timeout(45_000),
  });
  if (!res.ok) throw new Error(`Wikidata responded ${res.status}`);
  return (await res.json())?.results?.bindings ?? [];
}

/** "romantic comedy film" → "romantic comedy" */
function genreName(label) {
  return String(label ?? "").replace(/\s+film$/i, "").trim().toLowerCase();
}

/**
 * Cast qids in billing order for one film. SPARQL loses statement order, but the
 * entity record keeps it, and editors list the lead first (as in the Wikipedia
 * infobox). Used for the "Starring" hint. Throws on failure (not cached).
 *
 * @param {string} id  film qid, e.g. "Q3630260"
 * @returns {Promise<string[]>}
 */
export async function fetchCastOrder(id) {
  "use cache";
  cacheLife("days");

  const params = new URLSearchParams({ action: "wbgetentities", ids: id, props: "claims", format: "json" });
  const res = await fetch(`https://www.wikidata.org/w/api.php?${params}`, {
    headers: { "User-Agent": USER_AGENT },
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`Wikidata responded ${res.status}`);
  const claims = (await res.json())?.entities?.[id]?.claims?.P161 ?? [];
  return claims.map((claim) => claim?.mainsnak?.datavalue?.value?.id).filter((qid) => typeof qid === "string");
}

/** @returns {Promise<{ people: Record<string, string>, movies: object[] }>} Throws on failure (not cached). */
export async function fetchHotColdData() {
  "use cache";
  cacheLife("days");

  const keys = Object.keys(QUERIES);
  const results = await Promise.all(keys.map((key) => runQuery(QUERIES[key])));
  const rows = Object.fromEntries(keys.map((key, i) => [key, results[i]]));

  const movies = new Map();
  for (const row of rows.films) {
    const id = qid(row.film?.value);
    const title = cleanTitle(row.title?.value);
    if (!id || !title || movies.has(id)) continue;

    const movie = { id, title, links: Number(row.links?.value) || 0 };
    const year = Number.parseInt(row.released?.value?.slice(0, 4) ?? "", 10);
    if (Number.isFinite(year)) movie.year = year;

    const seen = new Set([titleKey(title)]);
    const aliases = [];
    for (const raw of (row.aliases?.value ?? "").split("|")) {
      const alias = cleanTitle(raw);
      if (alias && !seen.has(titleKey(alias))) {
        seen.add(titleKey(alias));
        aliases.push(alias);
      }
    }
    if (aliases.length) movie.aliases = aliases.slice(0, 5);
    movies.set(id, movie);
  }
  if (movies.size === 0) throw new Error("Wikidata returned no films");

  const people = {};
  for (const key of ["c", "d", "m"]) {
    for (const row of rows[key]) {
      const movie = movies.get(qid(row.film?.value));
      const person = qid(row.p?.value);
      if (!movie || !person || !row.name?.value) continue;
      people[person] = row.name.value;
      (movie[key] ??= []).includes(person) || movie[key].push(person);
    }
  }
  for (const row of rows.g) {
    const movie = movies.get(qid(row.film?.value));
    const genre = genreName(row.name?.value);
    if (!movie || !genre) continue;
    (movie.g ??= []).includes(genre) || movie.g.push(genre);
  }

  return { people, movies: [...movies.values()] };
}

/** Films worth checking for billing: the ones the games build puzzles from. */
const BILLED_MIN_YEAR = 2000;
const BILLED_MIN_LINKS = 4;
/** How many of the first-billed cast count as the film's leads. */
const LEAD_SLOTS = 6;
const TELUGU = "Q8097";

/**
 * Billing for every well-known film (2000 on, 4+ Wikipedia editions): the first
 * few cast in billing order (the leads; SPARQL loses statement order, the entity
 * record keeps it) and whether it's a Telugu film first: its first-listed original
 * language is Telugu or it has a Telugu original title. That tells a Telugu film
 * from a Tamil or Hindi one that merely lists Telugu as well. Fetched in
 * batches of 50, one after another (Wikimedia rate-limits bursts), and cached for
 * days. Throws if too many batches fail (not cached).
 *
 * @returns {Promise<{ films: Record<string, { cast: string[], telugu: boolean }> }>}
 */
export async function fetchFilmBilling() {
  "use cache";
  cacheLife("days");

  const { movies } = await fetchHotColdData();
  const ids = movies.filter((m) => (m.year ?? 0) >= BILLED_MIN_YEAR && m.links >= BILLED_MIN_LINKS).map((m) => m.id);
  const films = {};
  let failed = 0;
  const batches = [];
  for (let i = 0; i < ids.length; i += 50) batches.push(ids.slice(i, i + 50));
  for (const batch of batches) {
    const entities = await fetchClaims(batch).catch(() => null);
    if (!entities) {
      failed += 1;
      continue;
    }
    for (const id of batch) {
      const claims = entities[id]?.claims;
      if (!claims) continue;
      const value = (claim) => claim?.mainsnak?.datavalue?.value?.id;
      const cast = (claims.P161 ?? []).map(value).filter((q) => typeof q === "string").slice(0, LEAD_SLOTS);
      const language = (claims.P364 ?? []).map(value).find((q) => typeof q === "string");
      // Both signals are noisy on Wikidata; a film counts as Telugu if either says so.
      const teluguTitle = (claims.P1476 ?? []).some((claim) => claim?.mainsnak?.datavalue?.value?.language === "te");
      films[id] = { cast, telugu: !language || language === TELUGU || teluguTitle };
    }
  }
  if (failed > batches.length / 5) throw new Error(`Wikidata billing: ${failed} of ${batches.length} batches failed`);
  return { films };
}

/** Claims for up to 50 entities, retrying politely when rate-limited. */
async function fetchClaims(ids) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch("https://www.wikidata.org/w/api.php", {
      method: "POST",
      headers: { "User-Agent": USER_AGENT, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ action: "wbgetentities", ids: ids.join("|"), props: "claims", format: "json" }),
      signal: AbortSignal.timeout(30_000),
    });
    if (res.status === 429 || res.status >= 500) {
      await new Promise((resolve) => setTimeout(resolve, 1500 * (attempt + 1)));
      continue;
    }
    if (!res.ok) throw new Error(`Wikidata responded ${res.status}`);
    return (await res.json())?.entities ?? {};
  }
  throw new Error("Wikidata kept rate-limiting");
}

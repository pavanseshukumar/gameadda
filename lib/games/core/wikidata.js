/**
 * Server-only helpers for Wikidata / Wikipedia (free, no API key).
 *
 * Two things matter for these requests to keep working:
 *
 *  1. Wikimedia rejects automated requests whose User-Agent doesn't say who is
 *     calling and how to reach them (https://meta.wikimedia.org/wiki/User-Agent_policy).
 *     WIKI_USER_AGENT includes a contact: WIKIMEDIA_CONTACT if set (a URL or email
 *     for whoever runs the deployment), else the site's own URL (Netlify sets `URL`),
 *     else the project's repository.
 *
 *  2. Big SPARQL joins time out. Asking for cast, directors, composers and aliases
 *     in ONE query makes Wikidata build every combination of them per film before
 *     grouping, which blows past its 60 s limit (and the server function's). Ask for
 *     each in its own small query instead (`namesByFilm`) and merge the results.
 */

const ENDPOINT = "https://query.wikidata.org/sparql";
const CONTACT = process.env.WIKIMEDIA_CONTACT || process.env.URL || "https://github.com/pavanseshukumar/gameadda";

export const WIKI_USER_AGENT = `GameAdda/0.2 (Telugu party games; ${CONTACT})`;

/** Telugu-language films with at least `minSitelinks` Wikipedia editions, as a SPARQL pattern on `?film`. */
export function teluguFilms(minSitelinks) {
  return `?film wdt:P364 wd:Q8097 ; wdt:P31 wd:Q11424 ; wikibase:sitelinks ?sitelinks . FILTER(?sitelinks >= ${minSitelinks})`;
}

/** Run a SPARQL query (POST, so long queries never hit URL limits). Throws on failure. */
export async function sparql(query, { timeoutMs = 20_000 } = {}) {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      Accept: "application/sparql-results+json",
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent": WIKI_USER_AGENT,
    },
    body: `query=${encodeURIComponent(query)}`,
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!res.ok) throw new Error(`Wikidata responded ${res.status}`);
  return (await res.json())?.results?.bindings ?? [];
}

export const qidOf = (uri) => String(uri ?? "").split("/").pop();

/**
 * English names linked to each film through `prop` (e.g. P161 cast, P57 director,
 * P86 composer), as `Map<filmQid, string[]>`. One small query per property.
 */
export async function namesByFilm(films, prop, options) {
  const rows = await sparql(
    `SELECT ?film ?name WHERE { ${films} ?film wdt:${prop} ?p . ?p rdfs:label ?name . FILTER(LANG(?name) = "en") }`,
    options,
  );
  const map = new Map();
  for (const row of rows) {
    const id = qidOf(row.film?.value);
    const name = row.name?.value?.trim();
    if (!id || !name) continue;
    if (!map.has(id)) map.set(id, []);
    const list = map.get(id);
    if (!list.includes(name)) list.push(name);
  }
  return map;
}

/**
 * Cast, director and composer for every film, fetched in parallel. These are
 * extras (clues), so a query that fails just leaves that detail out: the films
 * themselves are what the games can't do without.
 */
export async function crewByFilm(films, options) {
  const [cast, directors, composers] = await Promise.allSettled([
    namesByFilm(films, "P161", options),
    namesByFilm(films, "P57", options),
    namesByFilm(films, "P86", options),
  ]);
  const ok = (r) => (r.status === "fulfilled" ? r.value : new Map());
  for (const r of [cast, directors, composers]) if (r.status === "rejected") console.warn("[wikidata] crew query failed:", r.reason?.message);
  return { cast: ok(cast), directors: ok(directors), composers: ok(composers) };
}

/** "A & B" from the first `max` names. */
export const joinFirst = (names, max = 2) => (names ?? []).slice(0, max).join(" & ");

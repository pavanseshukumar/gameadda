/**
 * Refreshes the Telugu movie snapshot (lib/games/core/tmdb-telugu.json) from TMDB,
 * and from it the games' own lists (see tmdb-derived.mjs): the slim film list the
 * bundled movie games ship, The Gist's plots and Cast List's characters.
 *
 *   npm run tmdb          refresh by hand
 *   npm run build         runs this first (the "prebuild" script)
 *
 * Needs TMDB_API_KEY (from the environment, .env.local or .env). Without it, or when
 * TMDB can't be reached, the committed snapshot is kept and the build carries on:
 * the games never call TMDB while people play, so they work either way.
 *
 * Why a snapshot and not a live API call: every film needs its own credits request
 * (~1,200 of them), which takes 20–40 s: too long for one serverless request.
 *
 * Note for Jio connections in India: Jio's DNS blocks api.themoviedb.org. Use another
 * DNS server (1.1.1.1 or 8.8.8.8) on this machine to refresh the snapshot locally.
 *
 * Data from TMDB (https://www.themoviedb.org). This product uses the TMDB API but is
 * not endorsed or certified by TMDB.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { writeDerivedLists } from "./tmdb-derived.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "lib/games/core/tmdb-telugu.json");
const API = "https://api.themoviedb.org/3";

/** No game shows a film released before this date: every movie game starts at 2000. */
const MIN_DATE = "2000-01-01";
const TODAY = new Date().toISOString().slice(0, 10);
/** Billed cast kept per film (TMDB lists 20+, down to the extras). */
const MAX_CAST = 12;
const MAX_ALIASES = 8;
/** Scene stills kept per film (Scene Stealer's pictures). */
const MAX_STILLS = 3;
/** A still narrower than this looks soft once Scene Stealer zooms into it. */
const MIN_STILL_WIDTH = 1280;
const CONCURRENCY = 10;
/** Fewer films than this means something went wrong: keep the old snapshot. */
const MIN_FILMS = 300;

const COMPOSER_JOBS = new Set(["Original Music Composer", "Music Director", "Music"]);
/** Alternative titles from these countries are English spellings people use. */
const ALIAS_COUNTRIES = new Set(["IN", "US", "GB", "AU", "CA", "AE", "SG", "MY"]);
/** Alternative-title types that aren't a Telugu film's English name. */
const SKIP_ALIAS_TYPES = /working|dub|translit|tamil|hindi|kannada|malayalam|bengali|marathi|translation/i;
/** Latin letters (accents allowed), digits and ordinary punctuation. */
const LATIN = /^[\p{Script=Latin}\d\s:;'’".,!?&()/+-]+$/u;

for (const file of [".env.local", ".env"]) {
  const path = join(ROOT, file);
  if (existsSync(path)) {
    try {
      process.loadEnvFile(path); // never overrides variables already set (e.g. Netlify's)
    } catch {
      /* older Node: rely on the real environment */
    }
  }
}
const KEY = process.env.TMDB_API_KEY?.trim();

function keepSnapshot(reason) {
  const have = existsSync(OUT);
  console.warn(`[tmdb] ${reason}. ${have ? "Keeping the committed snapshot." : "No snapshot to fall back on!"}`);
  // The game lists always follow the snapshot, even an old one.
  if (have) writeDerivedLists(JSON.parse(readFileSync(OUT, "utf8")), { minDate: MIN_DATE, today: TODAY });
  process.exit(have ? 0 : 1);
}

if (!KEY) keepSnapshot("TMDB_API_KEY is not set");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function tmdb(path, params = {}, { tries = 4, timeoutMs = 15_000 } = {}) {
  const url = new URL(API + path);
  for (const [k, v] of Object.entries({ api_key: KEY, ...params })) url.searchParams.set(k, String(v));
  for (let attempt = 1; ; attempt += 1) {
    let res;
    try {
      res = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), headers: { Accept: "application/json" } });
    } catch (error) {
      if (attempt >= tries) throw error;
      await sleep(500 * attempt);
      continue;
    }
    if (res.ok) return res.json();
    // 429: rate limited. 5xx: TMDB hiccup. Both are worth another go.
    if ((res.status === 429 || res.status >= 500) && attempt < tries) {
      await sleep((Number(res.headers.get("retry-after")) || attempt) * 1000);
      continue;
    }
    throw new Error(`TMDB ${res.status} for ${path}`);
  }
}

/** Run `fn` over `items`, `limit` at a time. */
async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i], i);
      }
    }),
  );
  return out;
}

const unique = (list) => [...new Set(list)];

function aliasesOf(details) {
  const title = details.title.trim();
  const seen = new Set([title.toLowerCase()]);
  const out = [];
  const add = (raw) => {
    const alias = String(raw ?? "").replace(/\s+/g, " ").trim();
    if (!alias || !LATIN.test(alias) || seen.has(alias.toLowerCase())) return;
    seen.add(alias.toLowerCase());
    out.push(alias);
  };
  add(details.original_title);
  for (const alt of details.alternative_titles?.titles ?? []) {
    if (!ALIAS_COUNTRIES.has(alt.iso_3166_1)) continue;
    // Working titles ("NTR 30"), dubs ("Arjun Varma"), other languages' titles and transliterations.
    if (SKIP_ALIAS_TYPES.test(alt.type ?? "")) continue;
    add(alt.title);
  }
  return out.slice(0, MAX_ALIASES);
}

/**
 * Wide stills with no text on them (TMDB tags images that carry no language as such),
 * best-rated first: Scene Stealer zooms into these.
 */
function stillsOf(details) {
  return (details.images?.backdrops ?? [])
    .filter((b) => b.iso_639_1 == null && b.width >= MIN_STILL_WIDTH && b.aspect_ratio >= 1.6 && typeof b.file_path === "string")
    .sort((a, b) => b.vote_average - a.vote_average || b.vote_count - a.vote_count || b.width - a.width)
    .map((b) => b.file_path)
    .slice(0, MAX_STILLS);
}

async function main() {
  const started = Date.now();
  let genres;
  try {
    // A quick first call: if TMDB is unreachable (or blocked), give up straight away.
    genres = await tmdb("/genre/movie/list", { language: "en" }, { tries: 2, timeoutMs: 10_000 });
  } catch (error) {
    keepSnapshot(`TMDB is unreachable (${error.message})`);
  }
  const genreName = new Map(genres.genres.map((g) => [g.id, g.name.toLowerCase()]));

  const discover = (page) =>
    tmdb("/discover/movie", {
      with_original_language: "te",
      "primary_release_date.gte": MIN_DATE,
      "primary_release_date.lte": TODAY,
      include_adult: false,
      sort_by: "vote_count.desc",
      page,
    });
  const first = await discover(1);
  const pages = Math.min(first.total_pages, 500);
  const rest = await mapLimit(Array.from({ length: pages - 1 }, (_, i) => i + 2), CONCURRENCY, discover);
  const listed = unique([first, ...rest].flatMap((p) => p.results.map((m) => m.id)));
  console.log(`[tmdb] ${listed.length} Telugu films released from ${MIN_DATE.slice(0, 4)} on; fetching credits…`);

  const people = {};
  const failed = [];
  const movies = (
    await mapLimit(listed, CONCURRENCY, async (id) => {
      let d;
      try {
        // include_image_language=null: only images with no language, i.e. no title or text on them.
        d = await tmdb(`/movie/${id}`, {
          append_to_response: "credits,alternative_titles,images",
          include_image_language: "null",
          language: "en-US",
        });
      } catch (error) {
        failed.push(`${id} (${error.message})`);
        return null;
      }
      // Released films only: nothing announced or still in production.
      if (!d?.title || !d.release_date || d.release_date < MIN_DATE || d.release_date > TODAY) return null;

      const name = (person) => {
        people[person.id] = person.name;
        return String(person.id);
      };
      const billed = [...(d.credits?.cast ?? [])].sort((a, b) => a.order - b.order).slice(0, MAX_CAST);
      const cast = billed.map(name);
      // The role each billed actor plays, in the same order ("" when TMDB has none): Cast List's names.
      const characters = billed.map((c) => String(c.character ?? "").replace(/\s+/g, " ").trim());
      const crew = d.credits?.crew ?? [];
      const directors = unique(crew.filter((c) => c.job === "Director").map(name));
      const composers = unique(crew.filter((c) => c.department === "Sound" && COMPOSER_JOBS.has(c.job)).map(name));

      const movie = { id: d.id, title: d.title.trim(), date: d.release_date, votes: d.vote_count };
      const aliases = aliasesOf(d);
      if (aliases.length) movie.aliases = aliases;
      if (d.poster_path) movie.poster = d.poster_path;
      const stills = stillsOf(d);
      if (stills.length) movie.stills = stills;
      const g = (d.genres ?? []).map((x) => genreName.get(x.id) ?? x.name.toLowerCase());
      if (g.length) movie.genres = g;
      if (cast.length) movie.cast = cast;
      if (characters.some(Boolean)) movie.characters = characters;
      // The plot in TMDB's English summary: The Gist's text, once it's cleaned up.
      const overview = String(d.overview ?? "").replace(/\s+/g, " ").trim();
      if (overview) movie.overview = overview;
      // The line from the poster: Tagline Trail's clue.
      const tagline = String(d.tagline ?? "").replace(/\s+/g, " ").trim();
      if (tagline) movie.tagline = tagline;
      if (directors.length) movie.directors = directors;
      if (composers.length) movie.composers = composers;
      return movie;
    })
  ).filter(Boolean);

  if (failed.length) console.warn(`[tmdb] ${failed.length} films failed: ${failed.slice(0, 5).join(", ")}…`);
  if (movies.length < MIN_FILMS) keepSnapshot(`Only ${movies.length} films came back`);

  movies.sort((a, b) => b.votes - a.votes || a.id - b.id);
  // Only people the kept films mention, sorted by id so refreshes diff cleanly.
  const used = new Set(movies.flatMap((m) => [...(m.cast ?? []), ...(m.directors ?? []), ...(m.composers ?? [])]));
  const names = Object.keys(people)
    .filter((id) => used.has(id))
    .sort((a, b) => a - b);

  // One film / person per line: small, readable diffs when the snapshot is refreshed.
  const json = [
    "{",
    `"source":"tmdb","fetchedAt":${JSON.stringify(new Date().toISOString().slice(0, 10))},`,
    `"people":{`,
    names.map((id) => `${JSON.stringify(id)}:${JSON.stringify(people[id])}`).join(",\n"),
    `},`,
    `"movies":[`,
    movies.map((m) => JSON.stringify(m)).join(",\n"),
    "]}",
    "",
  ].join("\n");
  JSON.parse(json); // never write a broken file
  const before = existsSync(OUT) ? readFileSync(OUT, "utf8").length : 0;
  writeFileSync(OUT, json);

  writeDerivedLists({ movies, people }, { minDate: MIN_DATE, today: TODAY });
  console.log(
    `[tmdb] Wrote ${movies.length} films and ${names.length} people (${Math.round(json.length / 1024)} KB, was ${Math.round(before / 1024)} KB) in ${Math.round((Date.now() - started) / 1000)} s.`,
  );
}

main().catch((error) => keepSnapshot(`Refresh failed (${error.message})`));

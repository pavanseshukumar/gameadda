/**
 * Builds the Telugu film-song snapshot from iTunes (https://itunes.apple.com/search):
 *
 *   lib/games/guess-the-song/itunes-songs.json    the song list the games ship:
 *                                                 [title, movie, year, composer] rows
 *   lib/games/guess-the-song/itunes-details.json  server-only: each song's clip,
 *                                                 singers, album and cover art
 *
 *   npm run songs
 *
 * How: one iTunes search per well-known Telugu film from the TMDB snapshot
 * (lib/games/core/tmdb-telugu.json, so run `npm run tmdb` first if it's stale).
 * Tracks are kept when their album (or a `From "Movie"` note) is that film's
 * soundtrack, they're in the Telugu genre (Hindi and Tamil dubs are filed under
 * Bollywood / Tamil), they have a 30-second clip, and they aren't a remix, lofi
 * edit, instrumental or background score. The film's year and composer come
 * from TMDB.
 *
 * Not part of `npm run build`: iTunes allows about 20 searches a minute, so ~600
 * films take ~35 minutes. Run it by hand now and then and commit the result.
 * iTunes isn't blocked on Jio.
 */

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const TMDB = join(ROOT, "lib/games/core/tmdb-telugu.json");
// A trial run: `node scripts/fetch-itunes.mjs --limit=20 --out=<folder>`.
const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split("=").slice(1).join("=");
const OUT_DIR = arg("out") ?? join(ROOT, "lib/games/guess-the-song");
const LIMIT = Number(arg("limit")) || Infinity;
const SONGS_OUT = join(OUT_DIR, "itunes-songs.json");
const DETAILS_OUT = join(OUT_DIR, "itunes-details.json");

/** Films searched: released 2000 on, rated by this many TMDB users. */
const MIN_YEAR = 2000;
const MIN_VOTES = 8;
/** Songs kept per film, in iTunes' own order (its best-known first). */
const MAX_PER_FILM = 5;
/** Gap between searches: iTunes allows ~20 a minute per IP. */
const GAP_MS = 3_100;
/** Fewer songs than this means something went wrong: keep the old snapshot. */
const MIN_SONGS = 200;

/** Re-recordings, edits and score, never the song itself. */
const ALTERED =
  /remix|lo-?fi|reprise|version|cover|instrumental|karaoke|slowed|reverb|unplugged|mashup|medley|\b8d\b|jukebox|theme|bgm|score|dialogue|promo|teaser|trailer|glimpse|ringtone|\bbit\b|sad\b|female|male\b|from the movie|lyric/i;
/** Albums that are score or compilations, even when the film's name is in them. */
const NOT_A_SOUNDTRACK = /score|bgm|\s-\sOST$|instrumental|jukebox|hits of|best of|tunes of|collection|melodies|karaoke|background/i;
/** iTunes genres for other languages' versions of a Telugu film's songs. */
const OTHER_GENRE = /bollywood|hindi|tamil|kannada|malayalam|marathi|bengali|punjabi/i;
const OTHER_LANGUAGE = /\b(tamil|hindi|malayalam|kannada)\b/i;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Same id rule as lib/games/guess-the-song/songs.js. */
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const plain = (text) =>
  String(text ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "");
const compact = (text) => plain(text).toLowerCase().replace(/[^a-z0-9]/g, "");
/** Spelling drift: "Baahubali" / "Bahubali", "Kaavaale" / "Kavale". */
const loose = (text) => compact(text).replace(/(.)\1+/g, "$1");

/** "Jalsa (2008 film)" → "Jalsa", accents dropped; "" when it isn't Latin text. */
function cleanName(raw) {
  const text = plain(raw)
    .replace(/\s*[([][^)\]]*[)\]]/g, "")
    .replace(/\s+-\s+telugu$/i, "") // "Kissik - TELUGU"
    .replace(/(\w['’])([A-Z])(?=[a-z])/g, (_, a, b) => a + b.toLowerCase()) // "You’Re" → "You’re"
    .replace(/\s+/g, " ")
    .trim();
  if (!/^[A-Za-z0-9\s'’.,!?&:-]+$/.test(text)) return "";
  return (text.match(/[a-z]/gi)?.length ?? 0) >= 3 ? text : "";
}

/** Where a track says it's from: its album, and any `(From "Movie")` note. */
function sourcesOf(track) {
  const note = /from\s+["“]([^"”]+)["”]/i.exec(`${track.trackName} ${track.collectionName ?? ""}`)?.[1] ?? "";
  return [track.collectionName ?? "", note].filter(Boolean).map(loose);
}

async function search(term) {
  const params = new URLSearchParams({ term, country: "IN", media: "music", entity: "song", limit: "100" });
  for (let attempt = 1; ; attempt += 1) {
    let res;
    try {
      res = await fetch(`https://itunes.apple.com/search?${params}`, { signal: AbortSignal.timeout(20_000) });
    } catch (error) {
      if (attempt >= 4) throw error;
      await sleep(10_000 * attempt);
      continue;
    }
    if (res.ok) return (await res.json())?.results ?? [];
    // 403 / 429: rate limited. Back off for a minute or more.
    if ((res.status === 403 || res.status === 429 || res.status >= 500) && attempt < 5) {
      console.warn(`[itunes] HTTP ${res.status}, waiting ${attempt} min…`);
      await sleep(60_000 * attempt);
      continue;
    }
    throw new Error(`iTunes ${res.status} for "${term}"`);
  }
}

function main() {
  if (!existsSync(TMDB)) throw new Error("No TMDB snapshot: run `npm run tmdb` first");
  const tmdb = JSON.parse(readFileSync(TMDB, "utf8"));
  const year = (m) => Number(m.date.slice(0, 4));
  const films = tmdb.movies.filter((m) => year(m) >= MIN_YEAR && m.votes >= MIN_VOTES).slice(0, LIMIT);
  // Titles shared by more than one Telugu film ("Devadasu"): those must match on year too.
  const sameTitle = new Map();
  for (const m of tmdb.movies) {
    const key = loose(cleanName(m.title).split(/:|\s[-–]\s/)[0]);
    sameTitle.set(key, (sameTitle.get(key) ?? 0) + 1);
  }
  return { tmdb, films, year, sameTitle };
}

/** Duos and trios TMDB lists one person at a time. */
const GROUPS = [
  ["Shankar–Ehsaan–Loy", /^(shankar mahadevan|ehsaan noorani|loy mendonsa)$/i],
  ["Vishal–Shekhar", /^(vishal dadlani|shekhar ravjiani)$/i],
  ["Salim–Sulaiman", /^(salim|sulaiman) merchant$/i],
  ["Ajay–Atul", /^(ajay|atul) gogavale$/i],
  ["Hiphop Tamizha", /^hiphop tamizha/i],
];
const groupName = (name) => GROUPS.find(([, pattern]) => pattern.test(name))?.[0] ?? name;
const NOT_A_COMPOSER = /various artists|soundtrack|chorus/i;

/**
 * Who composed this track. One TMDB composer (or one group): that's it. Several
 * (one did the songs, another the score; or a multi-composer album): the one
 * iTunes credits on the track or album, else the song is skipped. No TMDB
 * composer: the album artist, which for a soundtrack is its composer.
 */
function composerFor(composers, track) {
  if (composers.length === 1) return composers[0];
  const credits = loose(`${track.artistName ?? ""} ${track.collectionArtistName ?? ""}`);
  if (composers.length > 1) {
    const credited = composers.filter((name) => credits.includes(loose(name)));
    return credited.length === 1 ? credited[0] : null;
  }
  const albumArtist = cleanName(track.collectionArtistName ?? "");
  return albumArtist && !NOT_A_COMPOSER.test(albumArtist) ? albumArtist : null;
}

async function run() {
  const started = Date.now();
  const { tmdb, films, year, sameTitle } = main();
  console.log(`[itunes] Searching iTunes for ${films.length} Telugu films (~${Math.round((films.length * GAP_MS) / 60_000)} min)…`);

  const rows = [];
  const details = {};
  const seenIds = new Set();
  let filmsWithSongs = 0;

  for (const [n, film] of films.entries()) {
    const title = cleanName(film.title);
    if (!title) continue;
    const head = title.split(/:|\s[-–]\s/)[0].trim();
    const names = [title, head, ...(film.aliases ?? []).map(cleanName)].filter((t) => t && loose(t).length >= 3);
    const keys = [...new Set(names.map(loose))];
    const shared = (sameTitle.get(loose(head)) ?? 0) > 1;
    const composers = [
      ...new Set((film.composers ?? []).map((id) => tmdb.people[id]).filter(Boolean).map(groupName)),
    ];

    const isThisFilm = (track) => {
      // The album or note starts with the film's name; long names may sit anywhere in it.
      const sources = sourcesOf(track);
      if (!keys.some((key) => sources.some((s) => s.startsWith(key) || (key.length >= 8 && s.includes(key))))) return false;
      const released = track.releaseDate ? new Date(track.releaseDate).getFullYear() : null;
      if (!released) return !shared;
      // Soundtracks come out with the film (or just before). Older films' albums
      // often went digital years later, which is fine unless another film shares the title.
      if (Math.abs(released - year(film)) <= 1) return true;
      return !shared && released > year(film);
    };

    let results = [];
    try {
      results = await search(title);
      await sleep(GAP_MS);
      // Some films are listed under another spelling or their short name.
      if (!results.some(isThisFilm) && head !== title) {
        results = await search(head);
        await sleep(GAP_MS);
      }
    } catch (error) {
      console.warn(`[itunes] ${title}: ${error.message}`);
      continue;
    }

    const kept = [];
    const seenTitles = new Set();
    for (const track of results) {
      if (track.kind !== "song" || !track.previewUrl || !track.trackName) continue;
      if (OTHER_GENRE.test(track.primaryGenreName ?? "")) continue;
      if (ALTERED.test(track.trackName) || NOT_A_SOUNDTRACK.test(track.collectionName ?? "")) continue;
      if (OTHER_LANGUAGE.test(`${track.trackName} ${track.collectionName ?? ""}`)) continue;
      if (!isThisFilm(track)) continue;
      const songTitle = cleanName(track.trackName);
      if (!songTitle || seenTitles.has(loose(songTitle))) continue;
      seenTitles.add(loose(songTitle));
      const songComposer = composerFor(composers, track);
      if (!songComposer) continue;
      kept.push({ track, songTitle, songComposer });
      if (kept.length >= MAX_PER_FILM) break;
    }

    for (const { track, songTitle, songComposer } of kept) {
      const id = slug(`${songTitle}-${title}`);
      if (seenIds.has(id)) continue;
      seenIds.add(id);
      rows.push([songTitle, title, year(film), songComposer]);
      details[id] = {
        found: true,
        artist: track.artistName ?? null,
        album: track.collectionName ?? null,
        releaseYear: track.releaseDate ? new Date(track.releaseDate).getFullYear() : null,
        artworkUrl: track.artworkUrl100 ? track.artworkUrl100.replace(/\/\d+x\d+bb\./, "/600x600bb.") : null,
        previewUrl: track.previewUrl,
        trackUrl: track.trackViewUrl ?? null,
      };
    }
    if (kept.length) filmsWithSongs += 1;
    if ((n + 1) % 25 === 0) console.log(`[itunes] ${n + 1}/${films.length} films, ${rows.length} songs so far`);
  }

  if (rows.length < Math.min(MIN_SONGS, LIMIT)) {
    console.warn(`[itunes] Only ${rows.length} songs came back. Keeping the old snapshot.`);
    process.exit(existsSync(SONGS_OUT) ? 0 : 1);
  }

  rows.sort((a, b) => a[2] - b[2] || a[1].localeCompare(b[1]) || a[0].localeCompare(b[0]));
  // One song per line: readable diffs when the snapshot is refreshed.
  writeFileSync(SONGS_OUT, `[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]\n`);
  const ids = Object.keys(details).sort();
  writeFileSync(DETAILS_OUT, `{\n${ids.map((id) => `${JSON.stringify(id)}:${JSON.stringify(details[id])}`).join(",\n")}\n}\n`);
  console.log(
    `[itunes] Wrote ${rows.length} songs from ${filmsWithSongs} of ${films.length} films in ${Math.round((Date.now() - started) / 60_000)} min.`,
  );
}

run().catch((error) => {
  console.error(`[itunes] Failed: ${error.message}. Keeping the old snapshot.`);
  process.exit(existsSync(SONGS_OUT) ? 0 : 1);
});

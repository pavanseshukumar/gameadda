/**
 * Game lists built from the TMDB snapshot (lib/games/core/tmdb-telugu.json) by
 * scripts/fetch-tmdb.mjs, after a refresh and also when TMDB can't be reached, so
 * they always match the snapshot:
 *
 *   lib/games/core/tmdb-films.json        every film, slim (title, year, leads,
 *                                         director, music): the bundled movie games
 *   lib/games/core/popular-films.json     the well-known films, for the games' "Popular"
 *                                         choice: the most rated on TMDB, plus the ones
 *                                         kept by hand in lib/games/core/popular-picks.json
 *   lib/games/the-gist/tmdb-gists.json    The Gist: each film's plot, from TMDB's
 *                                         summary, with every name blanked out
 *   lib/games/cast-list/tmdb-casts.json   Cast List: each film's main characters
 *   lib/games/clue-cards/tmdb-titles.json Lost in Translation: the films listed in
 *                                         lib/games/clue-cards/title-translations.json
 *                                         (English translations of the titles, kept
 *                                         by hand) with a short plot and credits
 *   lib/games/clue-cards/tmdb-taglines.json
 *                                         Tagline Trail: each film's poster tagline,
 *                                         names blanked, with three films to choose from
 *   lib/games/clue-cards/tmdb-scenes.json  Scene Stealer: a still with no text on it
 *                                         for each well-known film
 *
 * Data from TMDB (https://www.themoviedb.org). This product uses the TMDB API but is
 * not endorsed or certified by TMDB.
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { cleanTitle } from "../lib/games/core/movieTitles.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const FILMS_OUT = join(ROOT, "lib/games/core/tmdb-films.json");
const PICKS_IN = join(ROOT, "lib/games/core/popular-picks.json");
const POPULAR_OUT = join(ROOT, "lib/games/core/popular-films.json");
const GISTS_OUT = join(ROOT, "lib/games/the-gist/tmdb-gists.json");
const CASTS_OUT = join(ROOT, "lib/games/cast-list/tmdb-casts.json");
const TRANSLATIONS_IN = join(ROOT, "lib/games/clue-cards/title-translations.json");
const TITLES_OUT = join(ROOT, "lib/games/clue-cards/tmdb-titles.json");
const TAGLINES_OUT = join(ROOT, "lib/games/clue-cards/tmdb-taglines.json");
const SCENES_OUT = join(ROOT, "lib/games/clue-cards/tmdb-scenes.json");

/** One record per line: readable diffs when the snapshot is refreshed. */
function writeList(path, rows) {
  writeFileSync(path, `[\n${rows.map((row) => JSON.stringify(row)).join(",\n")}\n]\n`);
}

/** Lower-case letters only, accents dropped: "Bāhubali" → "bahubali". */
const plain = (text) =>
  String(text ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const wordsOf = (text) => plain(text).match(/[a-z]+/g) ?? [];

/** Words too common to give a film away, so they're never blanked. */
const COMMON = new Set(
  "the a an and of in on at to for from with by is it his her their its my our your this that who what when where why how love life story man men woman women boy girl boys girls one two three day days night nights new old big little young return returns part chapter rise rule beginning conclusion".split(
    " ",
  ),
);

/* ------------------------------------------------------------------ */
/* The bundled film list                                                */
/* ------------------------------------------------------------------ */

function writeFilmList(movies, people) {
  const first = (ids) => (ids ?? []).map((id) => people[id]).find(Boolean);
  const films = movies.map((m) => {
    const film = { id: m.id, title: m.title, year: Number(m.date.slice(0, 4)), votes: m.votes };
    const leads = (m.cast ?? []).slice(0, 2).map((id) => people[id]).filter(Boolean);
    if (leads.length) film.leads = leads;
    if (first(m.directors)) film.director = first(m.directors);
    if (first(m.composers)) film.music = first(m.composers);
    return film;
  });
  writeList(FILMS_OUT, films);
  return films.length;
}

/* ------------------------------------------------------------------ */
/* Popular films                                                        */
/* ------------------------------------------------------------------ */

/** How many of the most rated films count as popular. */
const POPULAR_COUNT = 400;

/**
 * The ids of the popular films, best known first. TMDB's users are mostly recent and abroad,
 * so its ratings miss plenty of older hits: popular-picks.json adds those by hand (and can
 * take a film out).
 */
function writePopularFilms(movies) {
  const picks = JSON.parse(readFileSync(PICKS_IN, "utf8"));
  const added = new Set(picks.add.map((film) => film.id));
  const removed = new Set(picks.remove.map((film) => film.id));
  const films = [...movies]
    .sort((a, b) => b.votes - a.votes || a.id - b.id)
    .filter((m, rank) => (rank < POPULAR_COUNT || added.has(m.id)) && !removed.has(m.id));
  writeList(POPULAR_OUT, films.map((m) => m.id));
  return films.length;
}

/** What The Gist and Cast List show besides their own text (each list carries its own, so neither game ships the whole film list). */
function basics(m, people) {
  const first = (ids) => (ids ?? []).map((id) => people[id]).find(Boolean);
  const film = { id: m.id, title: m.title, year: Number(m.date.slice(0, 4)) };
  const leads = (m.cast ?? []).slice(0, 2).map((id) => people[id]).filter(Boolean);
  if (leads.length) film.leads = leads;
  if (first(m.directors)) film.director = first(m.directors);
  if (first(m.composers)) film.music = first(m.composers);
  // A few other spellings for typed guesses; the rest only add download size.
  if (m.aliases?.length) film.aliases = m.aliases.slice(0, 4);
  return film;
}

/* ------------------------------------------------------------------ */
/* Cast List                                                            */
/* ------------------------------------------------------------------ */

/** Role words: a part named only by these ("Police Inspector", "Hero's Mother") isn't a character anyone remembers. */
const ROLE_WORDS = new Set(
  `himself herself self themselves voice cameo special appearance guest item song dancer dancers
  police policeman cop cops inspector constable officer si ci dsp acp sp commissioner dgp ig sub head
  doctor dr nurse lawyer advocate judge journalist reporter editor anchor professor teacher lecturer
  principal student students priest pujari swamiji sarpanch mla mp minister cm pm chief president
  father mother dad mom amma nanna brother sister wife husband son daughter uncle aunt aunty grandfather
  grandmother grandma grandpa granny cousin friend friends lover girlfriend boyfriend fiance fiancee
  bride groom villain henchman henchmen goon goons rowdy gangster don boss owner manager driver
  servant maid watchman security guard waiter shopkeeper villager villagers farmer neighbour neighbor
  landlord tenant patient thief killer kid kids child baby little young younger elder old man woman
  boy girl lady gentleman person people member members group team leader king queen prince princess
  sir madam mr mrs ms miss`.split(/\s+/),
);

/** The part's name, or "" when it's a role rather than a character. */
function characterName(raw) {
  // "Kala Bhairava / Harsha" (a double role): the first name. "(voice)", "(uncredited)" go.
  const name = String(raw ?? "")
    .split("/")[0]
    .replace(/\([^)]*\)/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!name || !/^[A-Za-z][A-Za-z .'’-]*$/.test(name)) return "";
  if (/['’]s\b/i.test(name)) return ""; // "Harsha's Friend"
  const words = wordsOf(name);
  if (!words.some((w) => w.length >= 3 && !ROLE_WORDS.has(w))) return "";
  return name;
}

const MIN_CHARACTERS = 3;
const MAX_CHARACTERS = 4;

function writeCastLists(movies, people) {
  const out = [];
  for (const m of movies) {
    const titleWords = new Set([m.title, ...(m.aliases ?? [])].flatMap(wordsOf).filter((w) => w.length >= 3 && !COMMON.has(w)));
    const actorWords = new Set((m.cast ?? []).flatMap((id) => wordsOf(people[id])).filter((w) => w.length >= 3));
    const seen = new Set();
    const names = [];
    for (const raw of m.characters ?? []) {
      const name = characterName(raw);
      const words = wordsOf(name);
      // A character named after the film ("Pushpa Raj" in Pushpa) gives the title away;
      // one named like its actor ("Himself" in another form) isn't a character.
      if (!name || words.some((w) => titleWords.has(w)) || words.every((w) => actorWords.has(w))) continue;
      const key = words.join(" ");
      if (seen.has(key)) continue;
      seen.add(key);
      names.push(name);
      if (names.length === MAX_CHARACTERS) break;
    }
    if (names.length < MIN_CHARACTERS) continue;
    // Billing order puts the leads first; the game reveals the least telling name first.
    out.push({ ...basics(m, people), characters: names.reverse() });
  }
  writeList(CASTS_OUT, out);
  return out.length;
}

/* ------------------------------------------------------------------ */
/* The Gist                                                             */
/* ------------------------------------------------------------------ */

/** Encyclopedia-style summaries ("X is a 2014 Telugu drama film directed by…") name the film and its makers. */
const ENCYCLOPEDIC =
  /\b(is|was) an? [^.]{0,60}\b(film|movie)\b|\b(directed|produced|written|scripted|composed|helmed) by\b|\bstarring\b|\bstars\b|\bco-stars?\b|\bin the lead\b|\btelugu[- ]language\b|\bbox[- ]office\b|\bremake of\b|\bsequel (to|of)\b|\bprequel\b|\bbased on the\b.*\b(film|novel|book)\b|\bdubbed\b|\btitle role\b|\b(this|the) (film|movie)\b|\bflick\b/i;
const BLANK = "____";
const MIN_WORDS = 18;
const MAX_WORDS = 70;
/** More blanks than this and the text stops reading as a story. */
const MAX_BLANKS = 4;

/** Up to `maxWords` words, whole sentences only (the first one always). */
function trimToSentences(text, maxWords = MAX_WORDS) {
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g) ?? [text];
  let out = "";
  for (const sentence of sentences) {
    const next = out + sentence;
    if (out && next.trim().split(/\s+/).length > maxWords) break;
    out = next;
  }
  return out.trim();
}

/**
 * The summary with every give-away word blanked: words of the title (and its other
 * spellings), of the characters' names and of the cast and crew's names. null when
 * it can't be used: missing, too short, encyclopedia-style, or too many blanks.
 */
function gistOf(m, people, { minWords = MIN_WORDS, maxWords = MAX_WORDS } = {}) {
  const overview = String(m.overview ?? "").trim();
  if (!overview || ENCYCLOPEDIC.test(overview)) return null;
  const text = trimToSentences(overview, maxWords);
  if (text.split(/\s+/).length < minWords) return null;

  const secret = new Set();
  // Ordinary words in a title ("Son of Satyamurthy") stay: blanking them breaks the sentence.
  const titleWords = [m.title, ...(m.aliases ?? [])].flatMap(wordsOf).filter((w) => w.length >= 3 && !COMMON.has(w) && !ROLE_WORDS.has(w));
  for (const w of titleWords) secret.add(w);
  // Numbers in the title ("28 Degree Celsius", "Murder @ 10 AM") give it away too.
  for (const n of [m.title, ...(m.aliases ?? [])].flatMap((t) => String(t).match(/\d+/g) ?? [])) secret.add(n);
  for (const raw of m.characters ?? []) for (const w of wordsOf(raw)) if (w.length >= 3 && !ROLE_WORDS.has(w) && !COMMON.has(w)) secret.add(w);
  const crew = [...(m.cast ?? []), ...(m.directors ?? []), ...(m.composers ?? [])];
  for (const id of crew) for (const w of wordsOf(people[id])) if (w.length >= 3) secret.add(w);

  // A longer title word in another form: "degrees" for "Degree", "Venkatesa's".
  const isSecret = (key) => secret.has(key) || titleWords.some((w) => w.length >= 5 && key.startsWith(w) && key.length - w.length <= 2);
  const blanked = text
    .replace(/[\p{L}\d][\p{L}\d'’-]*/gu, (word) => {
      const key = plain(word).replace(/['’]s$/, "").replace(/[^a-z0-9]/g, "");
      if (!key || !isSecret(key)) return word;
      return /['’]s$/i.test(word) ? `${BLANK}’s` : BLANK;
    })
    // "Kala Bhairava" is one blank, not two.
    .replace(new RegExp(`${BLANK}(?:\\s+${BLANK})+`, "g"), () => BLANK);
  if (blanked.split(BLANK).length - 1 > MAX_BLANKS) return null;
  return blanked;
}

function writeGists(movies, people) {
  const out = [];
  for (const m of movies) {
    const story = gistOf(m, people);
    if (story) out.push({ ...basics(m, people), story });
  }
  writeList(GISTS_OUT, out);
  return out.length;
}

/* ------------------------------------------------------------------ */
/* Lost in Translation                                                  */
/* ------------------------------------------------------------------ */

/** A card's premise is one line, not The Gist's whole paragraph. */
const PREMISE_WORDS = { minWords: 8, maxWords: 32 };

/**
 * One card per translated title: the translation (kept by hand, so a refresh never
 * changes it), the film's short plot (blanked like The Gist's, or its genres when
 * TMDB's summary can't be used) and its stars and director.
 */
function writeTitleCards(movies, people) {
  const byId = new Map(movies.map((m) => [m.id, m]));
  const out = [];
  for (const { id, en, by } of JSON.parse(readFileSync(TRANSLATIONS_IN, "utf8"))) {
    const m = byId.get(id);
    if (!m || !en) continue;
    const card = { ...basics(m, people), en, by };
    const premise = gistOf(m, people, PREMISE_WORDS);
    if (premise) card.premise = premise;
    else if (m.genres?.length) card.genres = m.genres.slice(0, 3);
    out.push(card);
  }
  writeList(TITLES_OUT, out);
  return out.length;
}

/* ------------------------------------------------------------------ */
/* Tagline Trail                                                        */
/* ------------------------------------------------------------------ */

/** Fewer words than this (after blanking) and a tagline says nothing: "WANTED", "LAW". */
const MIN_TAGLINE_WORDS = 3;
/** A tagline is short: more blanks than this and nothing's left to read. */
const MAX_TAGLINE_BLANKS = 2;
/** Wrong options come from the films released this many years either side. */
const DECOY_YEARS = [3, 8, Infinity];
/** Only films this well known are wrong options: players can rule them out. */
const KNOWN_VOTES = 20;
/** Words a tagline can share with its title without giving it away. */
const FUNCTION_WORDS = new Set("the and for with from not are was you your our his her its who what all".split(" "));

/** A stable number from a film id and a salt: the same options on every build. */
function hashOf(id, salt) {
  let h = 2166136261 ^ salt;
  for (const ch of String(id)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return h >>> 0;
}

/**
 * The tagline with the title and the star and director names blanked; null when it
 * can't be used: not in Latin letters, too short, or mostly blanks once cleaned.
 */
function taglineOf(m, people) {
  // "|| Do Not Listen to Us ||": the bars are decoration.
  const text = String(m.tagline ?? "").replace(/^[\s|]+|[\s|]+$/g, "").trim();
  if (!text || /[^\u0000-\u024f\u2000-\u206f]/.test(text)) return null;
  // Unlike The Gist, ordinary title words go too: "The rule begins." is Pushpa 2 - The Rule.
  const secret = new Set([m.title, ...(m.aliases ?? [])].flatMap(wordsOf).filter((w) => w.length >= 3 && !FUNCTION_WORDS.has(w)));
  for (const n of [m.title, ...(m.aliases ?? [])].flatMap((t) => String(t).match(/\d+/g) ?? [])) secret.add(n);
  for (const id of [...(m.cast ?? []).slice(0, 6), ...(m.directors ?? [])]) for (const w of wordsOf(people[id])) if (w.length >= 3) secret.add(w);
  // Any longer word built on a title word: "Swaganika" for Swag.
  const isSecret = (key) => secret.has(key) || [...secret].some((w) => w.length >= 4 && key.startsWith(w));

  const words = wordsOf(text);
  const kept = words.filter((w) => !isSecret(w));
  if (words.length < MIN_TAGLINE_WORDS || kept.length < MIN_TAGLINE_WORDS || kept.length < words.length * 0.6) return null;
  // "A Film by ____" keeps three words but says nothing.
  if (kept.filter((w) => w.length >= 3 && !FUNCTION_WORDS.has(w)).length < 2) return null;
  const blanked = text
    .replace(/[\p{L}\d][\p{L}\d'’-]*/gu, (word) => {
      const key = plain(word).replace(/['’]s$/, "").replace(/[^a-z0-9]/g, "");
      return key && isSecret(key) ? BLANK : word;
    })
    .replace(new RegExp(`${BLANK}(?:\\s+${BLANK})+`, "g"), () => BLANK);
  return blanked.split(BLANK).length - 1 > MAX_TAGLINE_BLANKS ? null : blanked;
}

/**
 * Three wrong options for a card: well-known films (KNOWN_VOTES or more) from about the
 * same years that share a genre. An obscure answer so gets known options, and the
 * last clue can be solved by ruling them out.
 */
function decoysFor(m, pool) {
  const year = Number(m.date.slice(0, 4));
  const genres = new Set(m.genres ?? []);
  const own = new Set(wordsOf(m.title).filter((w) => w.length >= 4));
  const answer = cleanTitle(m.title).toLowerCase();
  // An option has to read as a title on the card (cleanTitle, as the game shows it),
  // and can't share the answer's name or words ("MAD" for MAD 2).
  const fair = pool.filter((o) => {
    const shown = cleanTitle(o.title).toLowerCase();
    return o.id !== m.id && o.votes >= KNOWN_VOTES && shown && shown !== answer && !wordsOf(o.title).some((w) => own.has(w));
  });
  for (const span of DECOY_YEARS) {
    const near = fair.filter((o) => Math.abs(Number(o.date.slice(0, 4)) - year) <= span && (span === Infinity || (o.genres ?? []).some((g) => genres.has(g))));
    if (near.length < 3) continue;
    // A known answer gets options about as famous; an obscure one any known film, so
    // the same few just-known films don't turn up on every card.
    const likely =
      m.votes >= KNOWN_VOTES
        ? near
            .sort((a, b) => Math.abs(Math.log1p(a.votes) - Math.log1p(m.votes)) - Math.abs(Math.log1p(b.votes) - Math.log1p(m.votes)) || a.id - b.id)
            .slice(0, 9)
        : near;
    // Two films called "Hero" can't both be options.
    const picked = [...new Map(likely.sort((a, b) => hashOf(m.id, a.id) - hashOf(m.id, b.id)).map((o) => [cleanTitle(o.title).toLowerCase(), o.title])).values()];
    if (picked.length >= 3) return picked.slice(0, 3);
  }
  return null;
}

function writeTaglineCards(movies, people) {
  // A line on several films ("Exploring Wonder Orbis") is a studio's slogan, not a clue.
  const uses = new Map();
  for (const m of movies) if (m.tagline) uses.set(plain(m.tagline).trim(), (uses.get(plain(m.tagline).trim()) ?? 0) + 1);
  const out = [];
  for (const m of movies) {
    if (uses.get(plain(m.tagline).trim()) > 1 || !cleanTitle(m.title)) continue;
    const tagline = taglineOf(m, people);
    if (!tagline) continue;
    const decoys = decoysFor(m, movies);
    if (decoys) out.push({ ...basics(m, people), genres: (m.genres ?? []).slice(0, 3), tagline, decoys });
  }
  writeList(TAGLINES_OUT, out);
  return out.length;
}

/* ------------------------------------------------------------------ */
/* Scene Stealer                                                        */
/* ------------------------------------------------------------------ */

/** Nobody can name a film from a still they've never seen: only films this many TMDB users rated. */
const MIN_SCENE_VOTES = 10;

/** One card per known film with a still that has no text on it (its best-rated one). */
function writeSceneCards(movies, people) {
  const out = [];
  for (const m of movies) {
    if (!m.stills?.length || m.votes < MIN_SCENE_VOTES || !cleanTitle(m.title)) continue;
    const { id, title, year, leads, director, aliases } = basics(m, people);
    const card = { id, title, year, still: m.stills[0] };
    if (leads) card.leads = leads;
    if (director) card.director = director;
    if (aliases) card.aliases = aliases;
    out.push(card);
  }
  writeList(SCENES_OUT, out);
  return out.length;
}

/** Writes every list from the snapshot; `today` drops anything not yet released. */
export function writeDerivedLists({ movies, people }, { minDate, today }) {
  const released = movies.filter((m) => m.date >= minDate && m.date <= today);
  // Making-of and other documentaries have no story or characters to guess from.
  const fiction = released.filter((m) => !(m.genres ?? []).includes("documentary"));
  const films = writeFilmList(released, people);
  const popular = writePopularFilms(fiction);
  const gists = writeGists(fiction, people);
  const casts = writeCastLists(fiction, people);
  const titles = writeTitleCards(fiction, people);
  const taglines = writeTaglineCards(fiction, people);
  const scenes = writeSceneCards(fiction, people);
  console.log(
    `[tmdb] Game lists: ${films} films (${popular} popular), ${gists} gists (The Gist), ${casts} cast lists (Cast List), ${titles} title cards (Lost in Translation), ${taglines} taglines (Tagline Trail), ${scenes} stills (Scene Stealer).`,
  );
}

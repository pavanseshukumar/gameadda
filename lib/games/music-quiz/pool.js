import { SONGS } from "../guess-the-song/songs";
import { drawWithoutRepeat } from "../core/random";
import { lookupDetails, preloadAudio } from "../tune-in/pool";

/**
 * Builds questions for the music quizzes (client side: needs the iTunes lookup).
 *
 *  - "composer": who's the music director? Answer from our song list (all songs
 *    have one); the clip is a bonus, so offline it's played without one.
 *  - "singer": who's singing? Answer from iTunes' artist credit, minus the
 *    composer and "Various Artists"; songs without a usable credit or a clip are
 *    skipped.
 *
 * Wrong options: other music directors from the song list, or well-known Telugu
 * playback singers from SINGERS. Option order is shuffled.
 */

/** Well-known Telugu playback singers, used as the wrong options. */
export const SINGERS = [
  "Sid Sriram", "S. P. Balasubrahmanyam", "K. S. Chithra", "Shreya Ghoshal", "Karthik", "Anurag Kulkarni",
  "Mangli", "Armaan Malik", "Rahul Sipligunj", "Kaala Bhairava", "Sunitha", "Geetha Madhuri", "Haricharan",
  "Shankar Mahadevan", "Javed Ali", "Chinmayi Sripaada", "Shweta Mohan", "Hemachandra", "Revanth",
  "Ramya Behara", "Mohana Bhogaraju", "Dhanunjay", "Ram Miriyala", "Sonu Nigam", "Udit Narayan", "Tippu",
  "Mano", "Mallikarjun", "Ranjith", "Benny Dayal", "Vijay Prakash", "Indravathi Chauhan", "Madhu Priya",
  "Yazin Nizar", "Nakash Aziz", "Kailash Kher", "Vijay Yesudas", "Sreerama Chandra", "Adnan Sami", "Shaan",
  "Hariharan", "Kousalya", "Usha", "Prudhvi Chandra",
];

const COMPOSER_COUNTS = SONGS.reduce((acc, s) => ({ ...acc, [s.composer]: (acc[s.composer] ?? 0) + 1 }), {});
/** Composers with a few songs make believable wrong options. */
const COMPOSERS = Object.keys(COMPOSER_COUNTS).filter((name) => COMPOSER_COUNTS[name] >= 2);

const words = (text) => String(text ?? "").toLowerCase().match(/[a-z]{3,}/g) ?? [];
const sharesWord = (a, b) => {
  const set = new Set(words(a));
  return words(b).some((w) => set.has(w));
};

/** "Sid Sriram & Sunitha, Devi Sri Prasad" → the singers, minus the composer and placeholders. */
export function singersFrom(artist, composer) {
  return String(artist ?? "")
    .split(/\s*(?:,|&|\/|\band\b|\bfeat\.?|\bft\.?)\s*/i)
    .map((name) => name.trim())
    .filter((name) => name && !/various artists|chorus|unknown/i.test(name) && !sharesWord(name, composer));
}

function pick(list, count, exclude) {
  const pool = list.filter((item) => !exclude(item));
  const out = [];
  while (out.length < count && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return out;
}

const shuffled = (items) => [...items].sort(() => Math.random() - 0.5);

function composerQuestion(song, details) {
  const wrong = pick(COMPOSERS, 3, (name) => name === song.composer);
  return {
    songId: song.id,
    songTitle: song.title,
    movie: song.movie,
    year: song.year,
    preview: details?.previewUrl ?? null,
    artwork: details?.artworkUrl ?? null,
    answer: song.composer,
    options: shuffled([song.composer, ...wrong]),
    credit: details?.artist ? `Sung by ${details.artist}` : null,
  };
}

function singerQuestion(song, details) {
  const singers = singersFrom(details.artist, song.composer);
  if (!singers.length) return null;
  const answer = singers[0];
  const wrong = pick(SINGERS, 3, (name) => singers.some((s) => sharesWord(s, name)));
  if (wrong.length < 3) return null;
  return {
    songId: song.id,
    songTitle: song.title,
    movie: song.movie,
    year: song.year,
    preview: details.previewUrl,
    artwork: details.artworkUrl ?? null,
    answer,
    options: shuffled([answer, ...wrong]),
    credit: `Sung by ${details.artist} · music by ${song.composer}`,
  };
}

const MAX_TRIES = 10;
/** Songs without a clip (or a usable singer credit), skipped for the session. */
const skip = { composer: new Set(), singer: new Set() };

/**
 * The next question. `kind` is "composer" or "singer".
 * @returns {Promise<{ question: object, recycled: boolean } | null>} null when none could be built (offline, for singers).
 */
export async function drawQuestion(kind, { usedSongIds, avoidId = null }) {
  let used = usedSongIds;
  let recycled = false;
  let offline = 0;
  for (let attempt = 0; attempt < MAX_TRIES; attempt += 1) {
    const ids = SONGS.filter((s) => !skip[kind].has(s.id)).map((s) => s.id);
    if (!ids.length) return null;
    const draw = drawWithoutRepeat(ids, used, Math.random(), avoidId);
    recycled ||= draw.recycled;
    used = draw.usedIds;
    const song = SONGS.find((s) => s.id === draw.id);
    let details = null;
    try {
      details = await lookupDetails(song.id);
    } catch {
      offline += 1;
      // No network: the composer quiz still works from our own list, just without the clip.
      if (kind === "composer" && offline >= 2) return { question: composerQuestion(song, null), recycled };
      continue;
    }
    if (!details?.found || !details.previewUrl) {
      if (kind === "composer") return { question: composerQuestion(song, null), recycled };
      skip[kind].add(song.id);
      continue;
    }
    const question = kind === "composer" ? composerQuestion(song, details) : singerQuestion(song, details);
    if (!question) {
      skip[kind].add(song.id);
      continue;
    }
    try {
      await preloadAudio(question.preview);
    } catch {
      if (kind === "composer") return { question: { ...question, preview: null }, recycled };
      skip[kind].add(song.id);
      continue;
    }
    return { question, recycled };
  }
  return null;
}

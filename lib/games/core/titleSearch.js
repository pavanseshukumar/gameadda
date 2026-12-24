import { phoneticKey, titleKey } from "./movieTitles";

/**
 * Suggestions while a movie's name is being typed, from a list the game ships with.
 * Telugu titles are spelled many ways, so what's typed also matches by sound:
 * "baahu" finds "Bahubali".
 *
 * @typedef {{ id: string, title: string, year?: number, aliases?: readonly string[] }} SearchMovie
 * @typedef {{ id: string, title: string, years: string }} TitleMatch  films that share a title come as one
 */

const wordsOf = (name) => name.split(/[^\p{L}\p{N}'’.]+/u).filter(Boolean);
/** The name from each of its words on: "Sita Ramam" → "Sita Ramam", "Ramam". */
const endingsOf = (name) => wordsOf(name).map((_, i, words) => words.slice(i).join(" "));

const keysOf = (names) => {
  const endings = names.flatMap(endingsOf);
  return {
    names: names.map(titleKey),
    words: names.flatMap(wordsOf).map(titleKey),
    endings: endings.map(titleKey),
    sounds: [...new Set(endings.map(phoneticKey))],
  };
};

/** 0 the name itself, 1 starts with it, 2 a word in it does, 3 sounds like it, 4 inside a word, Infinity no match. */
function rankIn(keys, typed, sound) {
  if (keys.names.includes(typed)) return 0;
  if (keys.names.some((name) => name.startsWith(typed))) return 1;
  if (keys.endings.some((ending) => ending.startsWith(typed))) return 2;
  if (sound.length >= 2 && keys.sounds.some((s) => s.startsWith(sound))) return 3;
  if (typed.length >= 3 && keys.words.some((word) => word.includes(typed))) return 4;
  return Infinity;
}
/** A film's other names come after every match on a real title: "hero" is Hero before Desamuduru, once sold as "Hero". */
const ALIAS_RANK = 5;

/**
 * @param {readonly SearchMovie[]} movies best known first: that's the order within each kind of match
 * @returns {(text: string, options?: { limit?: number, skip?: readonly string[] }) => TitleMatch[]}
 *   `skip`: titles to leave out (already guessed)
 */
export function createTitleSearch(movies) {
  const entries = new Map();
  for (const movie of movies) {
    const key = titleKey(movie.title);
    const same = entries.get(key);
    if (same) {
      same.years.push(movie.year);
      continue;
    }
    entries.set(key, {
      key,
      id: movie.id,
      title: movie.title,
      years: [movie.year],
      own: keysOf([movie.title]),
      aliases: keysOf([...(movie.aliases ?? [])]),
    });
  }
  const list = [...entries.values()];

  return function search(text, { limit = 5, skip = [] } = {}) {
    const typed = titleKey(text);
    if (typed.length < 2) return [];
    const sound = phoneticKey(text);
    const skipped = new Set(skip.map(titleKey));
    return list
      .filter((entry) => !skipped.has(entry.key))
      .map((entry) => ({ entry, rank: Math.min(rankIn(entry.own, typed, sound), ALIAS_RANK + rankIn(entry.aliases, typed, sound)) }))
      .filter((match) => match.rank < Infinity)
      .sort((a, b) => a.rank - b.rank)
      .slice(0, limit)
      .map(({ entry }) => ({ id: entry.id, title: entry.title, years: entry.years.filter(Boolean).join(", ") }));
  };
}

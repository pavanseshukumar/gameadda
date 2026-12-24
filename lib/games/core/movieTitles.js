/**
 * Title helpers for the movie games (Poster Puzzle, Hot & Cold): cleaning titles
 * from outside sources and judging a typed guess.
 *
 * Telugu titles have no single English spelling ("Baahubali" / "Bahubali",
 * "Geethanjali" / "Geetanjali", "Siva" / "Shiva"), so a guess is compared on a
 * loose phonetic key and allowed a typo or two on longer titles.
 *
 * @typedef {Object} PosterMovie
 * @property {string} id
 * @property {string} title
 * @property {number} [year]
 * @property {string} [lead]
 * @property {string} [director]
 * @property {string} [music]
 * @property {string[]} [aliases]   other accepted spellings
 * @property {string} poster        poster image URL (TMDB's image CDN)
 * @property {number} [tmdb]        TMDB film id (for the "Poster via TMDB" link)
 */

/** "Jalsa (2008 film)" → "Jalsa"; "" when the title isn't plain Latin text. */
export function cleanTitle(raw) {
  const title = String(raw ?? "")
    .replace(/_/g, " ")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!/^[A-Za-z0-9\s:'’.,!?&-]+$/.test(title)) return "";
  return (title.match(/[a-z]/gi)?.length ?? 0) >= 2 ? title : "";
}

/** Lower-case letters and digits only: "Ala Vaikunthapurramuloo!" → "alavaikunthapurramuloo". */
export function titleKey(text) {
  return String(text ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");
}

/** Spelling-insensitive key: long vowels shortened, aspirate h dropped, doubles squeezed. */
export function phoneticKey(text) {
  return titleKey(text)
    .replace(/ee/g, "i")
    .replace(/oo/g, "u")
    .replace(/(?<=.)h/g, "")
    .replace(/w/g, "v")
    .replace(/(.)\1+/g, "$1");
}

export function editDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = row;
  }
  return prev[b.length];
}

/** Typos forgiven: none for short titles, one from 5 letters, two from 10. */
export function allowedTypos(length) {
  if (length >= 10) return 2;
  if (length >= 5) return 1;
  return 0;
}

/** Every spelling we accept for a movie, including the part before a subtitle ("Baahubali: The Beginning"). */
export function acceptedTitles(movie) {
  const titles = [movie.title, ...(movie.aliases ?? [])];
  const heads = titles.map((t) => t.split(":")[0]).filter((head) => titleKey(head).length >= 4);
  return [...new Set([...titles, ...heads])];
}

/** The digits in a title, in order: "Khaidi No. 150" → "150". */
function digitsOf(text) {
  return titleKey(text).replace(/[^0-9]/g, "");
}

/** Spelling-insensitive matching needs at least this much of a title left after squeezing. */
const MIN_PHONETIC_LENGTH = 3;

/** True when a typed guess names the movie. */
export function isGuessCorrect(movie, guess) {
  // At least two real letters typed: "a" or "r" alone never names a movie.
  const plain = titleKey(guess);
  if (!movie || plain.length < 2) return false;
  const titles = acceptedTitles(movie);
  // The exact title (ignoring case, spaces and punctuation) always counts. Needed for titles
  // the phonetic key squeezes to almost nothing: "RRR" → "r", "A Aa" → "a".
  if (titles.some((title) => titleKey(title) === plain)) return true;
  const typed = phoneticKey(guess);
  // Numbers have to be right: "Aditya 368" isn't Aditya 369, and "Karthikeya" isn't Karthikeya 2.
  const typedDigits = digitsOf(guess);
  return titles.some((title) => {
    const answer = phoneticKey(title);
    // Too short once squeezed ("RRR" → "r"): only the exact title above counts, or
    // "rr" and "rrrr" would match too.
    if (answer.length < MIN_PHONETIC_LENGTH || digitsOf(title) !== typedDigits) return false;
    if (typed === answer) return true;
    return editDistance(typed, answer) <= allowedTypos(Math.min(typed.length, answer.length));
  });
}

/** True when a name is one of the film's own ("Kalki" for Kalki 2898-AD), or its title said the same way ("Kushi" and "Khushi"). */
export function isOwnName(movie, name) {
  const plain = titleKey(name);
  const sound = phoneticKey(name);
  return acceptedTitles(movie).some((title) => titleKey(title) === plain) || acceptedTitles({ title: movie.title }).some((title) => phoneticKey(title) === sound);
}

/**
 * `isGuessCorrect` for a game that ships its list of films: the exact name of another film
 * on the list is that film, not a typo, so "Mirai" doesn't count for "Mirchi".
 *
 * @param {readonly { title: string }[]} films
 */
export function createTitleJudge(films) {
  const titles = new Set(films.map((film) => titleKey(film.title)));
  return (movie, guess) => isGuessCorrect(movie, guess) && (!titles.has(titleKey(guess)) || isOwnName(movie, guess));
}

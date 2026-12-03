/**
 * Telugu movie titles for Jumble Rumble.
 *
 * The game prefers a larger pool fetched from Wikidata at runtime
 * (see `wikidata.js` and `/api/jumble-rumble/movies`). This hand-picked
 * list is always mixed in, and is the whole pool when the fetch fails.
 *
 * To add a movie, append an object to MOVIE_LIST:
 *
 *   {
 *     id: "unique-kebab-id",   // required, unique; don't rename once played
 *     title: "Movie Title",    // required, letters A–Z and spaces only are used for tiles
 *     year: 2024,              // optional, the "Year" clue
 *     lead: "Actor Name",      // optional, the "Starring" clue
 *     director: "Name",        // optional, the "Director" clue
 *     music: "Name",           // optional, the "Music" clue
 *   }
 *
 * Keep titles in their common English spelling: the tiles come straight from it.
 * Digits and punctuation are ignored, so prefer titles that are mostly letters.
 *
 * @typedef {Object} Movie
 * @property {string} id
 * @property {string} title
 * @property {number} [year]
 * @property {string} [lead]
 * @property {string} [director]
 * @property {string} [music]
 */

/** @type {Movie[]} */
const MOVIE_LIST = [
  { id: "mayabazar", title: "Mayabazar", year: 1957, lead: "NTR, ANR & Savitri", director: "K. V. Reddy", music: "Ghantasala" },
  { id: "shankarabharanam", title: "Shankarabharanam", year: 1980, lead: "J. V. Somayajulu", director: "K. Viswanath", music: "K. V. Mahadevan" },
  { id: "sagara-sangamam", title: "Sagara Sangamam", year: 1983, lead: "Kamal Haasan", director: "K. Viswanath", music: "Ilaiyaraaja" },
  { id: "siva", title: "Siva", year: 1989, lead: "Nagarjuna", director: "Ram Gopal Varma", music: "Ilaiyaraaja" },
  { id: "geethanjali", title: "Geethanjali", year: 1989, lead: "Nagarjuna", director: "Mani Ratnam", music: "Ilaiyaraaja" },
  { id: "tholi-prema", title: "Tholi Prema", year: 1998, lead: "Pawan Kalyan", director: "A. Karunakaran", music: "Deva" },
  { id: "nuvve-kavali", title: "Nuvve Kavali", year: 2000, lead: "Tarun", director: "K. Vijaya Bhaskar", music: "Koti" },
  { id: "khushi", title: "Khushi", year: 2001, lead: "Pawan Kalyan", director: "S. J. Suryah", music: "Mani Sharma" },
  { id: "murari", title: "Murari", year: 2001, lead: "Mahesh Babu", director: "Krishna Vamsi", music: "Mani Sharma" },
  { id: "nuvvu-naaku-nachav", title: "Nuvvu Naaku Nachav", year: 2001, lead: "Venkatesh", director: "K. Vijaya Bhaskar", music: "Koti" },
  { id: "indra", title: "Indra", year: 2002, lead: "Chiranjeevi", director: "B. Gopal", music: "Mani Sharma" },
  { id: "okkadu", title: "Okkadu", year: 2003, lead: "Mahesh Babu", director: "Gunasekhar", music: "Mani Sharma" },
  { id: "simhadri", title: "Simhadri", year: 2003, lead: "Jr NTR", director: "S. S. Rajamouli", music: "M. M. Keeravani" },
  { id: "arya", title: "Arya", year: 2004, lead: "Allu Arjun", director: "Sukumar", music: "Devi Sri Prasad" },
  { id: "athadu", title: "Athadu", year: 2005, lead: "Mahesh Babu", director: "Trivikram Srinivas", music: "Mani Sharma" },
  { id: "chatrapathi", title: "Chatrapathi", year: 2005, lead: "Prabhas", director: "S. S. Rajamouli", music: "M. M. Keeravani" },
  { id: "pokiri", title: "Pokiri", year: 2006, lead: "Mahesh Babu", director: "Puri Jagannadh", music: "Mani Sharma" },
  { id: "bommarillu", title: "Bommarillu", year: 2006, lead: "Siddharth", director: "Bhaskar", music: "Devi Sri Prasad" },
  { id: "happy-days", title: "Happy Days", year: 2007, lead: "Ensemble cast", director: "Sekhar Kammula", music: "Mickey J. Meyer" },
  { id: "yamadonga", title: "Yamadonga", year: 2007, lead: "Jr NTR", director: "S. S. Rajamouli", music: "M. M. Keeravani" },
  { id: "jalsa", title: "Jalsa", year: 2008, lead: "Pawan Kalyan", director: "Trivikram Srinivas", music: "Devi Sri Prasad" },
  { id: "magadheera", title: "Magadheera", year: 2009, lead: "Ram Charan", director: "S. S. Rajamouli", music: "M. M. Keeravani" },
  { id: "kick", title: "Kick", year: 2009, lead: "Ravi Teja", director: "Surender Reddy", music: "S. Thaman" },
  { id: "vedam", title: "Vedam", year: 2010, lead: "Allu Arjun & Anushka", director: "Krish Jagarlamudi", music: "M. M. Keeravani" },
  { id: "khaleja", title: "Khaleja", year: 2010, lead: "Mahesh Babu", director: "Trivikram Srinivas", music: "Mani Sharma" },
  { id: "ye-maaya-chesave", title: "Ye Maaya Chesave", year: 2010, lead: "Naga Chaitanya & Samantha", director: "Gautham Vasudev Menon", music: "A. R. Rahman" },
  { id: "dookudu", title: "Dookudu", year: 2011, lead: "Mahesh Babu", director: "Srinu Vaitla", music: "S. Thaman" },
  { id: "eega", title: "Eega", year: 2012, lead: "Nani", director: "S. S. Rajamouli", music: "M. M. Keeravani" },
  { id: "gabbar-singh", title: "Gabbar Singh", year: 2012, lead: "Pawan Kalyan", director: "Harish Shankar", music: "Devi Sri Prasad" },
  { id: "businessman", title: "Businessman", year: 2012, lead: "Mahesh Babu", director: "Puri Jagannadh", music: "S. Thaman" },
  { id: "mirchi", title: "Mirchi", year: 2013, lead: "Prabhas", director: "Koratala Siva", music: "Devi Sri Prasad" },
  { id: "attarintiki-daredi", title: "Attarintiki Daredi", year: 2013, lead: "Pawan Kalyan", director: "Trivikram Srinivas", music: "Devi Sri Prasad" },
  { id: "manam", title: "Manam", year: 2014, lead: "ANR, Nagarjuna & Naga Chaitanya", director: "Vikram Kumar", music: "Anup Rubens" },
  { id: "baahubali", title: "Baahubali", year: 2015, lead: "Prabhas", director: "S. S. Rajamouli", music: "M. M. Keeravani" },
  { id: "srimanthudu", title: "Srimanthudu", year: 2015, lead: "Mahesh Babu", director: "Koratala Siva", music: "Devi Sri Prasad" },
  { id: "pelli-choopulu", title: "Pelli Choopulu", year: 2016, lead: "Vijay Deverakonda", director: "Tharun Bhascker", music: "Vivek Sagar" },
  { id: "arjun-reddy", title: "Arjun Reddy", year: 2017, lead: "Vijay Deverakonda", director: "Sandeep Reddy Vanga", music: "Radhan" },
  { id: "fidaa", title: "Fidaa", year: 2017, lead: "Varun Tej & Sai Pallavi", director: "Sekhar Kammula", music: "Shakthikanth Karthick" },
  { id: "rangasthalam", title: "Rangasthalam", year: 2018, lead: "Ram Charan", director: "Sukumar", music: "Devi Sri Prasad" },
  { id: "mahanati", title: "Mahanati", year: 2018, lead: "Keerthy Suresh", director: "Nag Ashwin", music: "Mickey J. Meyer" },
  { id: "jersey", title: "Jersey", year: 2019, lead: "Nani", director: "Gowtam Tinnanuri", music: "Anirudh Ravichander" },
  { id: "ala-vaikunthapurramuloo", title: "Ala Vaikunthapurramuloo", year: 2020, lead: "Allu Arjun", director: "Trivikram Srinivas", music: "S. Thaman" },
  { id: "bheeshma", title: "Bheeshma", year: 2020, lead: "Nithiin", director: "Venky Kudumula", music: "Mahati Swara Sagar" },
  { id: "pushpa", title: "Pushpa", year: 2021, lead: "Allu Arjun", director: "Sukumar", music: "Devi Sri Prasad" },
  { id: "sita-ramam", title: "Sita Ramam", year: 2022, lead: "Dulquer Salmaan", director: "Hanu Raghavapudi", music: "Vishal Chandrasekhar" },
  { id: "hi-nanna", title: "Hi Nanna", year: 2023, lead: "Nani", director: "Shouryuv", music: "Hesham Abdul Wahab" },
];

/** Upper-case words of letters only, e.g. "Hi Nanna" → ["HI", "NANNA"]. */
export function answerWords(movie) {
  return movie.title
    .toUpperCase()
    .replace(/[^A-Z\s]/g, "")
    .split(/\s+/)
    .filter(Boolean);
}

/** Dedupe key: two movies with the same tile letters are the same puzzle. */
function answerKey(movie) {
  return answerWords(movie).join(" ");
}

const MIN_LETTERS = 3;
const MAX_LETTERS = 22;
const MAX_WORDS = 4;

/**
 * Turn a raw English title from an outside source into a tile-friendly one,
 * or return "" when it can't be played: "Jalsa (2008 film)" → "Jalsa",
 * accents dropped, anything with digits or non-Latin letters rejected
 * ("Arya 2" would jumble to just ARYA, which is a different movie).
 */
export function cleanTitle(raw) {
  const title = String(raw ?? "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!title || /\d/.test(title) || !/^[A-Za-z\s:'’.,!?&-]+$/.test(title)) return "";
  return title;
}

/** True when a movie makes a fair puzzle: 3–22 letters across at most 4 words. */
export function isPlayable(movie) {
  if (!movie || typeof movie.id !== "string" || typeof movie.title !== "string") return false;
  const words = answerWords(movie);
  const letters = words.join("").length;
  return words.length <= MAX_WORDS && letters >= MIN_LETTERS && letters <= MAX_LETTERS;
}

/** Combine pools, keeping the first copy of each title. */
export function mergeMovies(...lists) {
  const seen = new Set();
  const merged = [];
  for (const movie of lists.flat()) {
    if (!isPlayable(movie)) continue;
    const key = answerKey(movie);
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(movie);
  }
  return merged;
}

function defineMovies(list) {
  if (process.env.NODE_ENV !== "production") {
    const seen = new Set();
    for (const movie of list) {
      if (!movie.id || !movie.title) console.warn(`[movies] Movie "${movie.id ?? movie.title}" is missing fields.`);
      if (answerWords(movie).join("").length < 3) console.warn(`[movies] "${movie.title}" is too short to jumble.`);
      if (seen.has(movie.id)) console.warn(`[movies] Duplicate movie id "${movie.id}".`);
      seen.add(movie.id);
    }
  }
  return Object.freeze(list.map((movie) => Object.freeze({ ...movie })));
}

export const MOVIES = defineMovies(MOVIE_LIST);
export const MOVIE_IDS = MOVIES.map((movie) => movie.id);
const MOVIES_BY_ID = new Map(MOVIES.map((movie) => [movie.id, movie]));

export function getMovieById(id) {
  return MOVIES_BY_ID.get(id) ?? null;
}

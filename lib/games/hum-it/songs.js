/**
 * Songs for Hum It. One person hums the song (no words), their team names it.
 *
 * Telugu songs come from Guess the Song's list. Hindi and English are kept here,
 * picked to be songs most families can hum. Row format: [title, from, year].
 * "from" is the movie, or for English songs the artist or source.
 *
 * Ids are `<language>:<title + from>`, so renaming one changes its id (that only
 * matters for "don't repeat a song" history in saved games).
 */

import { SONGS as TELUGU_SONGS } from "../guess-the-song/songs";

const HINDI = [
  ["Tum Hi Ho", "Aashiqui 2", 2013],
  ["Kal Ho Naa Ho", "Kal Ho Naa Ho", 2003],
  ["Chaiyya Chaiyya", "Dil Se..", 1998],
  ["Tujhe Dekha To", "Dilwale Dulhania Le Jayenge", 1995],
  ["Kesariya", "Brahmastra", 2022],
  ["Jai Ho", "Slumdog Millionaire", 2008],
  ["Chak De India", "Chak De! India", 2007],
  ["Lungi Dance", "Chennai Express", 2013],
  ["Badtameez Dil", "Yeh Jawaani Hai Deewani", 2013],
  ["Balam Pichkari", "Yeh Jawaani Hai Deewani", 2013],
  ["Kabira", "Yeh Jawaani Hai Deewani", 2013],
  ["London Thumakda", "Queen", 2014],
  ["Gallan Goodiyaan", "Dil Dhadakne Do", 2015],
  ["Malhari", "Bajirao Mastani", 2015],
  ["Ghoomar", "Padmaavat", 2018],
  ["Kajra Re", "Bunty Aur Babli", 2005],
  ["Munni Badnaam Hui", "Dabangg", 2010],
  ["Sheila Ki Jawani", "Tees Maar Khan", 2010],
  ["Chammak Challo", "Ra.One", 2011],
  ["Desi Girl", "Dostana", 2008],
  ["Apna Time Aayega", "Gully Boy", 2019],
  ["Tujh Mein Rab Dikhta Hai", "Rab Ne Bana Di Jodi", 2008],
  ["Pehla Nasha", "Jo Jeeta Wohi Sikandar", 1992],
  ["Mere Sapno Ki Rani", "Aradhana", 1969],
  ["Chura Liya Hai Tumne", "Yaadon Ki Baaraat", 1973],
  ["Senorita", "Zindagi Na Milegi Dobara", 2011],
  ["Jhoome Jo Pathaan", "Pathaan", 2023],
  ["Chaleya", "Jawan", 2023],
  ["Dola Re Dola", "Devdas", 2002],
  ["Zinda", "Bhaag Milkha Bhaag", 2013],
  ["Gerua", "Dilwale", 2015],
  ["Kar Har Maidaan Fateh", "Sanju", 2018],
  ["Ainvayi Ainvayi", "Band Baaja Baaraat", 2010],
  ["Nagada Sang Dhol", "Goliyon Ki Raasleela Ram-Leela", 2013],
];

const ENGLISH = [
  ["Shape of You", "Ed Sheeran", 2017],
  ["Perfect", "Ed Sheeran", 2017],
  ["Happy", "Pharrell Williams", 2013],
  ["Bohemian Rhapsody", "Queen", 1975],
  ["We Will Rock You", "Queen", 1977],
  ["We Are the Champions", "Queen", 1977],
  ["Billie Jean", "Michael Jackson", 1982],
  ["Thriller", "Michael Jackson", 1982],
  ["Let It Go", "Frozen", 2013],
  ["Hakuna Matata", "The Lion King", 1994],
  ["My Heart Will Go On", "Céline Dion · Titanic", 1997],
  ["Uptown Funk", "Mark Ronson ft. Bruno Mars", 2014],
  ["Rolling in the Deep", "Adele", 2010],
  ["Someone Like You", "Adele", 2011],
  ["Hey Jude", "The Beatles", 1968],
  ["Yellow Submarine", "The Beatles", 1966],
  ["Baby", "Justin Bieber", 2010],
  ["Despacito", "Luis Fonsi ft. Daddy Yankee", 2017],
  ["Believer", "Imagine Dragons", 2017],
  ["Single Ladies", "Beyoncé", 2008],
  ["Waka Waka", "Shakira", 2010],
  ["Gangnam Style", "PSY", 2012],
  ["Dance Monkey", "Tones and I", 2019],
  ["Blinding Lights", "The Weeknd", 2019],
  ["Shake It Off", "Taylor Swift", 2014],
  ["Baby Shark", "Pinkfong", 2016],
  ["Twinkle Twinkle Little Star", "Nursery rhyme", null],
  ["Happy Birthday to You", "Traditional", null],
  ["Jingle Bells", "Traditional", null],
];

const slug = (text) => String(text).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const LANGUAGES = Object.freeze([
  { key: "telugu", label: "Telugu" },
  { key: "hindi", label: "Hindi" },
  { key: "english", label: "English" },
]);
export const LANGUAGE_KEYS = LANGUAGES.map((l) => l.key);

/** @type {{ id: string, lang: string, title: string, from: string, year: number|null }[]} */
export const HUM_SONGS = [
  ...TELUGU_SONGS.map((s) => ({ id: `telugu:${s.id}`, lang: "telugu", title: s.title, from: s.movie, year: s.year ?? null })),
  ...HINDI.map(([title, from, year]) => ({ id: `hindi:${slug(`${title} ${from}`)}`, lang: "hindi", title, from, year })),
  ...ENGLISH.map(([title, from, year]) => ({ id: `english:${slug(`${title} ${from}`)}`, lang: "english", title, from, year })),
];

const BY_ID = new Map(HUM_SONGS.map((s) => [s.id, s]));
export const getHumSong = (id) => BY_ID.get(id) ?? null;
export const songIdsFor = (langs) => HUM_SONGS.filter((s) => langs.includes(s.lang)).map((s) => s.id);
export const languageLabel = (key) => LANGUAGES.find((l) => l.key === key)?.label ?? "";

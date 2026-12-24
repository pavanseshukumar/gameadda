/**
 * Head Rush's word deck, built from content already shipped in the repo, so the
 * game needs no network:
 *
 *   - Telugu Movies and Tollywood Stars: every film in the TMDB snapshot and the
 *     stars billed in the top two of at least two of them (core/tmdbFilms.js,
 *     shipped with the app).
 *   - Everything else: Pictionary Party's curated word bank
 *     (lib/games/pictionary/data/words.js), all difficulties.
 *
 * To add words, add them to those sources; ids stay stable because they come
 * from the source ids (saved games reference them in `usedWordIds`).
 */
import { WORDS } from "../pictionary/data/words";
import { CATEGORIES } from "../pictionary/data/categories";
import { cleanTitle, titleKey } from "../core/movieTitles";
import { filmsIn, isPopular, pickFilmSet } from "../core/popularFilms";
import { TMDB_FILMS, leadingStars } from "../core/tmdbFilms";
import { KIDS_CATEGORIES, KIDS_WORDS } from "./kids-words";

/** Every TMDB film, best known first, one card per title. */
function teluguMovies() {
  const seen = new Set();
  const out = [];
  for (const film of TMDB_FILMS) {
    const title = cleanTitle(film.title);
    const key = titleKey(title);
    if (!title || seen.has(key)) continue;
    seen.add(key);
    out.push({ id: film.id, title });
  }
  return out;
}

const personKey = (name) => name.toLowerCase().replace(/[^a-z]/g, "");

/** One card per person (letters-only key: "Jr NTR" = "Jr. NTR"). */
function tollywoodStars() {
  const seen = new Set();
  return leadingStars(2).filter((name) => {
    const key = personKey(name);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** Deck categories, in the order the setup screen lists them. */
export const HEAD_RUSH_CATEGORIES = [
  { id: "telugu-movies", label: "Telugu Movies", color: "#E2508E" },
  { id: "tollywood-stars", label: "Tollywood Stars", color: "#F4A62A" },
  { id: "movies", label: "World Movies", color: CATEGORIES.movies?.color ?? "#1FA0B8" },
  { id: "person", label: CATEGORIES.person.label, color: CATEGORIES.person.color },
  { id: "place", label: CATEGORIES.place.label, color: CATEGORIES.place.color },
  { id: "animal", label: CATEGORIES.animal.label, color: CATEGORIES.animal.color },
  { id: "object", label: CATEGORIES.object.label, color: CATEGORIES.object.color },
  { id: "action", label: CATEGORIES.action.label, color: CATEGORIES.action.color },
  { id: "food", label: CATEGORIES.food.label, color: CATEGORIES.food.color },
];

export const DEFAULT_CATEGORY_IDS = ["telugu-movies", "tollywood-stars", "person", "animal", "food", "action"];

/** Stars billed in the top two of at least two popular films. */
const POPULAR_STARS = new Set(leadingStars(2, filmsIn("popular", TMDB_FILMS)).map(personKey));

/** `{ id, text, category }` for every card in the deck. `obscure`: a film or star left out of the "Popular" choice. */
export const HEAD_RUSH_WORDS = [
  ...teluguMovies().map((movie) => ({ id: `tm:${movie.id}`, text: movie.title, category: "telugu-movies", obscure: !isPopular(movie.id) })),
  ...tollywoodStars().map((name) => ({ id: `ts:${slug(name)}`, text: name, category: "tollywood-stars", obscure: !POPULAR_STARS.has(personKey(name)) })),
  ...WORDS.filter((word) => HEAD_RUSH_CATEGORIES.some((c) => c.id === word.category)).map(({ id, text, category }) => ({
    id,
    text,
    category,
  })),
];

// Lookups cover the kids' deck too: Head Rush Kids runs on this same engine.
const ALL_WORDS = [...HEAD_RUSH_WORDS, ...KIDS_WORDS];
const ALL_CATEGORIES = [...HEAD_RUSH_CATEGORIES, ...KIDS_CATEGORIES];
const BY_ID = new Map(ALL_WORDS.map((word) => [word.id, word]));

export function getWord(id) {
  return BY_ID.get(id) ?? null;
}

/** Word ids in the chosen categories; `filmSet` ("popular" or "all") narrows the Telugu films and stars. */
export function wordIdsIn(categoryIds, filmSet) {
  const popularOnly = pickFilmSet(filmSet) === "popular";
  return ALL_WORDS.filter((word) => categoryIds.includes(word.category) && !(popularOnly && word.obscure)).map((word) => word.id);
}

export function categoryOf(id) {
  return ALL_CATEGORIES.find((c) => c.id === id) ?? { id, label: "Mystery", color: "#8E63E6" };
}

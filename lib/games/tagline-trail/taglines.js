import TAGLINES from "./tmdb-taglines.json";
import { fromTmdb } from "../core/tmdbGameFilm";
import { TMDB_FILMS } from "../core/tmdbFilms";
import { cleanTitle } from "../core/movieTitles";

/**
 * Tagline Trail's cards: Telugu films from 2000 on with a poster tagline on TMDB
 * (tmdb-taglines.json, written by scripts/tmdb-derived.mjs from the TMDB snapshot).
 * Any word that gives the film away is already blanked out.
 *
 * @typedef {import("../core/tmdbGameFilm").GameFilm & { tagline: string, genres: string[], votes: number }} TaglineCard
 */

/** @type {readonly TaglineCard[]} best known first */
export const TAGLINE_CARDS = Object.freeze(
  TAGLINES.map((row) => fromTmdb(row, { tagline: row.tagline, genres: Object.freeze(row.genres ?? []), votes: row.votes ?? 0 })).filter(Boolean),
);

const BY_ID = new Map(TAGLINE_CARDS.map((card) => [card.id, card]));
export const getCard = (id) => BY_ID.get(id) ?? null;

/**
 * Films the four-choice clue can offer as wrong answers: the better-known part of the
 * whole film list (a decoy nobody has heard of is no decoy), with a plain English title.
 */
export const DECOYS = Object.freeze(
  TMDB_FILMS.slice(0, 600)
    .map((film) => ({ id: film.id, title: cleanTitle(film.title), year: film.year }))
    .filter((film) => film.title),
);

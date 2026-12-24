import { createTitleJudge } from "../core/movieTitles";
import { filmSetOptions, isPopular } from "../core/popularFilms";
import { createTitleSearch } from "../core/titleSearch";
import { withStore } from "./store";

/**
 * A clue-card game about films: the title is typed, with the game's films listed under
 * the box while typing. The decks are the popular films and all of them; the list under
 * the box has every film whichever is played.
 *
 * @param {string} key  the saved session's name
 * @param {(import("./engine").ClueCard & { aliases?: string[], listedAliases?: string[], popular?: boolean })[]} cards  best known first.
 *   `aliases` are other spellings that count as right; `listedAliases` (default: all of
 *   them) are the ones that may bring the film up in the list. `popular` marks a card
 *   whose id isn't TMDB's (one written by hand) as a well-known film.
 */
export function movieGame(key, cards) {
  const films = cards.map((card) => ({ id: card.id, title: card.answer, year: card.year, aliases: card.listedAliases ?? card.aliases }));
  const names = createTitleJudge(films);
  const decks = {
    popular: cards.filter((card) => card.popular || isPopular(card.id)).map((card) => card.id),
    all: cards.map((card) => card.id),
  };
  return {
    ...withStore(key, cards, {
      noun: ["film", "films"],
      decks: filmSetOptions(decks.popular.length, decks.all.length).map((option) => ({ ...option, ids: decks[option.value] })),
      judgeGuess: (card, text) => (names({ title: card.answer, aliases: card.aliases }, text) ? "right" : "wrong"),
    }),
    suggest: createTitleSearch(films),
  };
}

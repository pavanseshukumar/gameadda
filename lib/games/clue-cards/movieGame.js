import { createTitleJudge } from "../core/movieTitles";
import { createTitleSearch } from "../core/titleSearch";
import { withStore } from "./store";

/**
 * A clue-card game about films: the title is typed, with the deck's films listed under
 * the box while typing.
 *
 * @param {string} key  the saved session's name
 * @param {(import("./engine").ClueCard & { aliases?: string[], listedAliases?: string[] })[]} cards  best known first.
 *   `aliases` are other spellings that count as right; `listedAliases` (default: all of
 *   them) are the ones that may bring the film up in the list.
 */
export function movieGame(key, cards) {
  const films = cards.map((card) => ({ id: card.id, title: card.answer, year: card.year, aliases: card.listedAliases ?? card.aliases }));
  const names = createTitleJudge(films);
  return {
    ...withStore(key, cards, {
      judgeGuess: (card, text) => (names({ title: card.answer, aliases: card.aliases }, text) ? "right" : "wrong"),
    }),
    suggest: createTitleSearch(films),
  };
}

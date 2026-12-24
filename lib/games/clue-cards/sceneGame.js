import { isGuessCorrect } from "../core/movieTitles";
import { createTitleSearch } from "../core/titleSearch";
import { withStore } from "./store";
import { SCENE_CARDS } from "./scenes";

const filmOf = (card) => ({ id: card.id, title: card.answer, year: card.year, aliases: card.aliases });

export const sceneStealer = {
  ...withStore("gameadda:scene-stealer", SCENE_CARDS, {
    judgeGuess: (card, text) => (isGuessCorrect(filmOf(card), text) ? "right" : "wrong"),
  }),
  suggest: createTitleSearch(SCENE_CARDS.map(filmOf)),
};

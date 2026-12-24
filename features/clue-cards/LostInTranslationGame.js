"use client";

import { lostInTranslation } from "@/lib/games/clue-cards/games";
import { CLUE_POINTS } from "@/lib/games/clue-cards/engine";
import { ClueCardsGame } from "./ClueCardsGame";

const COPY = {
  eyebrow: "Title game",
  title: (
    <>
      Lost in
      {" "}
      <span className="text-accent-2">Translation</span>
    </>
  ),
  intro: "A Telugu movie title, translated into English. Type the original Telugu title.",
  thing: "movie",
  answerLabel: "The movie",
  cardIcon: "🔤",
  guessLabel: "Telugu title",
  guessPlaceholder: "Type the Telugu title",
  leadClue: true,
  rules: [
    { title: "Read the translation", body: "Each card is a Telugu movie title turned into English: “Doll’s house” is Bommarillu. Name the film by its Telugu title." },
    { title: "Fewer clues, more points", body: `Name it on the translation for ${CLUE_POINTS[0]}. Need the year and story? ${CLUE_POINTS[1]}. The stars and director? ${CLUE_POINTS[2]}.` },
    { title: "Type your guess", body: "Start typing and pick the movie from the list, or type it all: small spelling slips are fine. Wrong guesses cost only time." },
  ],
};

export function LostInTranslationGame() {
  return <ClueCardsGame game={lostInTranslation} copy={COPY} />;
}

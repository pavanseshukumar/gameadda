"use client";

import { lostInTranslation } from "@/lib/games/clue-cards/games";
import { CLUE_POINTS } from "@/lib/games/clue-cards/engine";
import { ClueCardsGame } from "./ClueCardsGame";

const COPY = {
  eyebrow: "Title game",
  title: (
    <>
      Lost in
      <br />
      <span className="text-accent-2">Translation</span>
    </>
  ),
  intro: "A Telugu movie title, translated into English. Say the original Telugu title out loud.",
  thing: "movie",
  answerLabel: "The movie",
  cardIcon: "🔤",
  sayIt: "Say the Telugu title out loud, then show the answer",
  leadClue: true,
  rules: [
    { title: "Read the translation", body: "Each card is a Telugu movie title turned into English: “Doll’s house” is Bommarillu. Say the Telugu title." },
    { title: "Fewer clues, more points", body: `Say it on the translation for ${CLUE_POINTS[0]}. Need the year and story? ${CLUE_POINTS[1]}. The stars and director? ${CLUE_POINTS[2]}.` },
    { title: "Say it, then show", body: "Say the title out loud, show the answer, and mark it Got it or Missed. Close enough counts!" },
  ],
};

export function LostInTranslationGame() {
  return <ClueCardsGame game={lostInTranslation} copy={COPY} />;
}

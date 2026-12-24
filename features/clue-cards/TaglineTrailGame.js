"use client";

import { taglineTrail } from "@/lib/games/clue-cards/taglineGame";
import { CLUE_POINTS } from "@/lib/games/clue-cards/engine";
import { ClueCardsGame } from "./ClueCardsGame";

const COPY = {
  eyebrow: "Poster game",
  title: (
    <>
      Tagline
      <br />
      <span className="text-accent-2">Trail</span>
    </>
  ),
  intro: "The line from a Telugu movie's poster. Say which film it sells.",
  thing: "movie",
  answerLabel: "The movie",
  cardIcon: "🎞️",
  sayIt: "Say the movie out loud, then show the answer",
  leadClue: true,
  rules: [
    { title: "Read the tagline", body: "Each card is the line from a film's poster: “The Ultimate Revenge Story.” is Eega. Names in it are blanked out." },
    { title: "Fewer clues, more points", body: `Say it on the tagline for ${CLUE_POINTS[0]}. Need the year and genre? ${CLUE_POINTS[1]}. The stars and four films to pick from? ${CLUE_POINTS[2]}.` },
    { title: "Say it, then show", body: "Say the title out loud, show the answer, and mark it Got it or Missed. Close enough counts!" },
  ],
};

export function TaglineTrailGame() {
  return <ClueCardsGame game={taglineTrail} copy={COPY} />;
}

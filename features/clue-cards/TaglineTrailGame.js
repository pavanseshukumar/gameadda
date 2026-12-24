"use client";

import { taglineTrail } from "@/lib/games/clue-cards/taglineGame";
import { CLUE_POINTS } from "@/lib/games/clue-cards/engine";
import { ClueCardsGame } from "./ClueCardsGame";

const COPY = {
  eyebrow: "Poster game",
  title: (
    <>
      Tagline
      {" "}
      <span className="text-accent-2">Trail</span>
    </>
  ),
  intro: "The line from a Telugu movie's poster. Name the film it sells.",
  thing: "movie",
  answerLabel: "The movie",
  cardIcon: "🎞️",
  guessLabel: "Movie name",
  guessPlaceholder: "Type the movie name",
  leadClue: true,
  rules: [
    { title: "Read the tagline", body: "Each card is the line from a film's poster: “The Ultimate Revenge Story.” is Eega. Names in it are blanked out." },
    { title: "Fewer clues, more points", body: `Name it on the tagline for ${CLUE_POINTS[0]}. Need the year and genre? ${CLUE_POINTS[1]}. The stars, and four films to pick from? ${CLUE_POINTS[2]}.` },
    { title: "Type your guess", body: "Start typing and pick the movie from the list, or type it all: small spelling slips are fine. Wrong guesses cost only time. With four films up, tap one: you get a single try." },
  ],
};

export function TaglineTrailGame() {
  return <ClueCardsGame game={taglineTrail} copy={COPY} />;
}

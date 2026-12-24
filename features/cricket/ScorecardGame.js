"use client";

import { scorecard } from "@/lib/games/cricket/scorecard";
import { CREDIT } from "@/lib/games/cricket/players";
import { CLUE_POINTS } from "@/lib/games/clue-cards/engine";
import { ClueCardsGame } from "@/features/clue-cards/ClueCardsGame";

const COPY = {
  eyebrow: "Cricket game · IPL",
  title: (
    <>
      Score
      <span className="text-accent-2">card</span>
    </>
  ),
  intro: "An IPL player's career in numbers. Type who it is.",
  thing: "player",
  answerLabel: "The player",
  cardIcon: "🏏",
  sayIt: "Guess as often as you like",
  guessLabel: "Player name",
  guessPlaceholder: "Type the player’s name",
  deckTitle: "Players",
  deckHint: "Stars are the 100 biggest IPL careers.",
  credit: CREDIT,
  rules: [
    { title: "Read the numbers", body: "Each card is an IPL career: batter or bowler, the years he played, and his best numbers. Work out who it is." },
    { title: "Fewer clues, more points", body: `Name him on the numbers for ${CLUE_POINTS[0]}. Need the teams he played for? ${CLUE_POINTS[1]}. Still stuck? Pick from four names for ${CLUE_POINTS[2]}.` },
    { title: "Type your guess", body: "A surname is enough if only one player has it, and small spelling slips are fine. Wrong guesses cost only time. With four names up, tap one: you get a single try." },
  ],
};

export function ScorecardGame() {
  return <ClueCardsGame game={scorecard} copy={COPY} />;
}

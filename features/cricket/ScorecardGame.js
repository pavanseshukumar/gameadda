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
  intro: "An IPL player's career in numbers. Say who it is.",
  thing: "player",
  answerLabel: "The player",
  cardIcon: "🏏",
  sayIt: "Say the player out loud, then show the answer",
  deckTitle: "Players",
  deckHint: "Stars are the 100 biggest IPL careers.",
  credit: CREDIT,
  rules: [
    { title: "Read the numbers", body: "Each card is an IPL career: batter or bowler, the years he played, and his best numbers. Say who it is." },
    { title: "Fewer clues, more points", body: `Name him on the numbers for ${CLUE_POINTS[0]}. Need the teams he played for? ${CLUE_POINTS[1]}. Still stuck? Pick from four names for ${CLUE_POINTS[2]}.` },
    { title: "Say it, then show", body: "Say the name out loud, show the answer, and mark it Got it or Missed. Close enough counts! With four names up, just tap one." },
  ],
};

export function ScorecardGame() {
  return <ClueCardsGame game={scorecard} copy={COPY} />;
}

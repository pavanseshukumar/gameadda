"use client";

import { songStory } from "@/lib/games/clue-cards/games";
import { CLUE_POINTS } from "@/lib/games/clue-cards/engine";
import { ClueCardsGame } from "./ClueCardsGame";

const COPY = {
  eyebrow: "Music game",
  title: (
    <>
      Song
      <br />
      <span className="text-accent-2">Story</span>
    </>
  ),
  intro: "A Telugu film song, told in English: what happens in it, what the title means, who made it. Name the song in as few clues as you can.",
  thing: "song",
  answerLabel: "The song",
  cardIcon: "🎵",
  sayIt: "Name the song out loud, then show the answer",
  rules: [
    { title: "Read the clue", body: "Each card is a Telugu film song described in English. The first clue tells you what happens in the song." },
    { title: "Fewer clues, more points", body: `Name it on clue 1 for ${CLUE_POINTS[0]}. Need the title’s meaning? ${CLUE_POINTS[1]}. The movie and singer? ${CLUE_POINTS[2]}.` },
    { title: "Say it, then show", body: "Say the song out loud, show the answer, and mark it Got it or Missed. Every team gets one song per round." },
  ],
};

export function SongStoryGame() {
  return <ClueCardsGame game={songStory} copy={COPY} />;
}

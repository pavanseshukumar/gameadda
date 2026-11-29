"use client";

import { memeDialogue } from "@/lib/games/clue-cards/games";
import { CLUE_POINTS } from "@/lib/games/clue-cards/engine";
import { ClueCardsGame } from "./ClueCardsGame";

const COPY = {
  eyebrow: "Meme game",
  title: (
    <>
      Meme
      <br />
      <span className="text-accent-2">Dialogue</span>
    </>
  ),
  intro: "Every group chat has its favourite Telugu movie dialogues. Read when the meme gets used, then say the dialogue out loud.",
  thing: "dialogue",
  answerLabel: "The dialogue",
  cardIcon: "😎",
  sayIt: "Say the dialogue out loud, then show the answer",
  rules: [
    { title: "Read the meme", body: "Each card is a famous Telugu movie dialogue. The first clue says when people use it as a meme." },
    { title: "Fewer clues, more points", body: `Say it on clue 1 for ${CLUE_POINTS[0]}. Need the scene? ${CLUE_POINTS[1]}. The actor and movie? ${CLUE_POINTS[2]}.` },
    { title: "Say it, then show", body: "Say the dialogue out loud, show the answer, and mark it Got it or Missed. Close enough counts!" },
  ],
};

export function MemeDialogueGame() {
  return <ClueCardsGame game={memeDialogue} copy={COPY} />;
}

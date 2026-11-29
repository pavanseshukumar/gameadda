"use client";

import { musicDirectorStore } from "@/lib/games/music-quiz/stores";
import { MusicQuizGame, RULES } from "./MusicQuizGame";

const COPY = {
  eyebrow: "Music game · 🎼",
  title: (
    <>
      Music
      <br />
      <span className="text-accent-2">Director</span>
    </>
  ),
  intro: "Hear a Telugu film song and name its music director. Devi Sri Prasad, Thaman or Keeravani?",
  question: "Who’s the music director?",
  answerLabel: "Music director",
  noun: "music director",
  offline: "Couldn’t find a song. Check the connection and try again.",
};
COPY.rules = RULES(COPY);

export function MusicDirectorGame() {
  return <MusicQuizGame kind="composer" store={musicDirectorStore} copy={COPY} />;
}

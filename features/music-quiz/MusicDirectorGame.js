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
  intro: "Just listen: no song name, no movie. Who composed it? Devi Sri Prasad, Thaman or Keeravani?",
  question: "Who’s the music director?",
  answerLabel: "Music director",
  noun: "music director",
  offline: "Couldn’t load a song clip (it needs the internet). Check the connection and try again.",
};
COPY.rules = RULES(COPY);

export function MusicDirectorGame() {
  return <MusicQuizGame kind="composer" store={musicDirectorStore} copy={COPY} />;
}

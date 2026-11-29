"use client";

import { nameTheSingerStore } from "@/lib/games/music-quiz/stores";
import { MusicQuizGame, RULES } from "./MusicQuizGame";

const COPY = {
  eyebrow: "Music game · 🎤",
  title: (
    <>
      Name the
      <br />
      <span className="text-accent-2">Singer</span>
    </>
  ),
  intro: "Just listen: no song name, no movie. Whose voice is it? Sid Sriram, Shreya Ghoshal or Anurag Kulkarni?",
  question: "Who’s singing?",
  answerLabel: "Singer",
  noun: "singer",
  offline: "Couldn’t load a song clip (it needs the internet). Check the connection and try again.",
};
COPY.rules = RULES(COPY);

export function NameTheSingerGame() {
  return <MusicQuizGame kind="singer" store={nameTheSingerStore} copy={COPY} />;
}

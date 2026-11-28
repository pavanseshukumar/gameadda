"use client";

import { TeamSetup } from "@/components/game/TeamSetup";
import { LETTER_COST, MIN_SONG_POINTS, SONG_POINTS, STARTING_LIVES, TURN_SECONDS } from "@/lib/games/guess-the-song/engine";
import { SONGS } from "@/lib/games/guess-the-song/songs";

const RULES = [
  {
    title: "Your own song",
    body: `Each round, every team gets its own hidden Telugu song title and ${STARTING_LIVES} lives, one turn each. The movie, year and music are your clues.`,
  },
  {
    title: "Fewer letters, more points",
    body: `Name the song with no letters for ${SONG_POINTS}. Every letter you call costs ${LETTER_COST}, vowels too (down to ${MIN_SONG_POINTS}). A miss, a wrong song guess or ${TURN_SECONDS}s without a call also costs a life.`,
  },
  {
    title: "Win the song",
    body: `Name it (or reveal every letter) to score what it’s worth right then. Lose all ${STARTING_LIVES} lives and you get one last guess at the song; miss it and you score 0.`,
  },
];

export function SetupScreen({ initialTeams, onStart }) {
  return (
    <TeamSetup
      eyebrow={`Party game · ${SONGS.length} songs`}
      title={
        <>
          Guess the
          <br />
          <span className="text-accent">Telugu Song</span>
        </>
      }
      intro="Gather round one screen, pick your teams, and race to crack the song title."
      rules={RULES}
      initialTeams={initialTeams}
      onStart={onStart}
    />
  );
}

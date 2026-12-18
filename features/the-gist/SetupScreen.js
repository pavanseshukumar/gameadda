"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import {
  CLUE_COST,
  DEFAULT_TURN_SECONDS,
  END_POINTS,
  MOVIE_COUNT,
  START_POINTS,
  TURN_SECONDS_OPTIONS,
} from "@/lib/games/the-gist/engine";

const RULES = [
  {
    title: "Read the gist",
    body: "You get a few lines about a Telugu movie: either the whole story in short, or one scene from it. No names, no title.",
  },
  {
    title: "Name it fast",
    body: `Type as many guesses as you like. It's worth ${START_POINTS} at the start, sliding to ${END_POINTS} as the clock runs. Stuck? Pick a clue for ${CLUE_COST} each: who's starring, the year, director, music, or the movie's other gist.`,
  },
  { title: "Steal it", body: "Playing in teams? Out of time, and the next team gets one steal: half the time, and its points start at half and drop as it goes." },
];

export function SetupScreen({ initialTeams, initialSeconds, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(
    TURN_SECONDS_OPTIONS.includes(initialSeconds) ? initialSeconds : DEFAULT_TURN_SECONDS,
  );

  return (
    <TeamSetup
      eyebrow={`Movie game · ${MOVIE_COUNT} movies`}
      title={
        <>
          The <span className="text-accent-2">Gist</span>
        </>
      }
      intro="A Telugu movie in a few lines, or one scene from it. Name the film before the clock (and your points) run down."
      rules={RULES}
      initialTeams={initialTeams}
      onStart={(drafts) => onStart(drafts, { turnSeconds })}
    >
      <section className="card flex flex-col gap-5 rounded-[1.75rem] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-xl font-bold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">Points slide down across the whole turn.</p>
          </div>
          <Segmented
            labelledBy="timer-heading"
            value={turnSeconds}
            onChange={setTurnSeconds}
            options={TURN_SECONDS_OPTIONS.map((seconds) => ({ value: seconds, label: `${seconds}s` }))}
            className="w-full sm:w-auto sm:min-w-64"
          />
        </div>
      </section>
    </TeamSetup>
  );
}

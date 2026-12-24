"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import {
  CLUE_COST,
  DEFAULT_TURN_SECONDS,
  END_POINTS,
  MOVIE_COUNT,
  START_POINTS,
  TURN_SECONDS_OPTIONS,
} from "@/lib/games/the-gist/engine";
import { GIST_MOVIES } from "@/lib/games/the-gist/gists";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  {
    title: "Read the gist",
    body: "You get the story of a Telugu movie (2000 onwards) in a few lines. Every name is blanked out, and so is the title.",
  },
  {
    title: "Name it fast",
    body: `Type as many guesses as you like. It's worth ${START_POINTS} at the start, sliding to ${END_POINTS} as the clock runs. Stuck? Pick a clue for ${CLUE_COST} each: who's starring, the year, director or music.`,
  },
  { title: "Steal it", body: "Playing in teams? Out of time, and the next team gets one steal: half the time, and its points start at half and drop as it goes." },
];

export function SetupScreen({ initialTeams, initialSeconds, initialFilms, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(
    initialSeconds ?? DEFAULT_TURN_SECONDS,
  );
  const [films, setFilms] = useState(initialFilms);

  return (
    <TeamSetup
      eyebrow={`Movie game · ${MOVIE_COUNT} movies`}
      title={
        <>
          The <span className="text-accent-2">Gist</span>
        </>
      }
      intro="A Telugu movie's story in a few lines, names blanked out. Name the film before the clock (and your points) run down."
      rules={RULES}
      initialTeams={initialTeams}
      onStart={(drafts) => onStart(drafts, { turnSeconds, films })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={GIST_MOVIES} />
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">Points slide down across the whole turn.</p>
          </div>
          <TimePicker
            labelledBy="timer-heading"
            value={turnSeconds}
            onChange={setTurnSeconds}
            options={TURN_SECONDS_OPTIONS}
            className="w-full sm:w-auto sm:min-w-80"
          />
        </div>
      </section>
    </TeamSetup>
  );
}

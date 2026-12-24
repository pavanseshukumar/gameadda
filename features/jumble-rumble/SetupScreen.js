"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import {
  BASE_POINTS,
  DEFAULT_TURN_SECONDS,
  HINT_COST,
  TURN_SECONDS_OPTIONS,
} from "@/lib/games/jumble-rumble/engine";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Unscramble", body: "A Telugu movie title is jumbled into letter tiles. Tap them into the slots in order." },
  { title: "Beat the clock", body: `Solve it for ${BASE_POINTS} points plus 1 per second left. Hints cost ${HINT_COST} each.` },
  { title: "Steal it", body: "Playing in teams? Wrong or out of time, and the next team gets one steal: half the time, and its points start at half and drop as it goes." },
];

/** @param {{ pool: import("@/lib/games/jumble-rumble/moviePool").MoviePool | null }} props */
export function SetupScreen({ initialTeams, initialSeconds, initialFilms, pool, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(initialSeconds ?? DEFAULT_TURN_SECONDS);
  const [films, setFilms] = useState(initialFilms);
  const poolLabel = !pool
    ? "loading movies…"
    : `${pool.movies.length.toLocaleString()} movies`;

  return (
    <TeamSetup
      eyebrow={`Word game · ${poolLabel}`}
      title={
        <>
          Jumble
          {" "}
          <span className="text-accent-2">Rumble</span>
        </>
      }
      intro="Scrambled Telugu movie titles, a ticking clock and bragging rights on the line."
      rules={RULES}
      initialTeams={initialTeams}
      onStart={(drafts) => onStart(drafts, { turnSeconds, films })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={pool?.movies} />
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">Seconds each team gets per try.</p>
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

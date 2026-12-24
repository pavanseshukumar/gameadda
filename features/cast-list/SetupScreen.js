"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import { CLUE_COST, DEFAULT_TURN_SECONDS, MOVIE_COUNT, NAME_WORTH, TURN_SECONDS_OPTIONS } from "@/lib/games/cast-list/engine";
import { ROLL_CALL_MOVIES } from "@/lib/games/cast-list/characters";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  {
    title: "One name at a time",
    body: "You see one character's name from a Telugu movie and name the film. Kattappa? That's Baahubali.",
  },
  {
    title: "Fewer names, more points",
    body: `Naming it on the first name is worth ${NAME_WORTH[0]}. Each extra name makes it easier and worth less (${NAME_WORTH.join(" → ")}). Clues (year, starring, director, music) cost ${CLUE_COST} each.`,
  },
  { title: "Steal it", body: "Playing in teams? Out of time, and the next team gets one steal: half the time and half the points, with the same names still up." },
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
          Cast <span className="text-accent-2">List</span>
        </>
      }
      intro="Character names from a Telugu movie, read out one by one. Name the film with as few as you can."
      rules={RULES}
      initialTeams={initialTeams}
      onStart={(drafts) => onStart(drafts, { turnSeconds, films })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={ROLL_CALL_MOVIES} />
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">Time to name it, with or without more names.</p>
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

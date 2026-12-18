"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { CLUE_COST, DEFAULT_TURN_SECONDS, MOVIE_COUNT, NAME_WORTH, TURN_SECONDS_OPTIONS } from "@/lib/games/roll-call/engine";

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

export function SetupScreen({ initialTeams, initialSeconds, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(
    TURN_SECONDS_OPTIONS.includes(initialSeconds) ? initialSeconds : DEFAULT_TURN_SECONDS,
  );

  return (
    <TeamSetup
      eyebrow={`Movie game · ${MOVIE_COUNT} movies`}
      title={
        <>
          Roll <span className="text-accent-2">Call</span>
        </>
      }
      intro="Character names from a Telugu movie, read out one by one. Name the film with as few as you can."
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
            <p className="text-sm text-muted">Time to name it, with or without more names.</p>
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

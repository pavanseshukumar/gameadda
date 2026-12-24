"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import { CHOICES_COST, CLUE_COST, DEFAULT_TURN_SECONDS, START_POINTS, TURN_SECONDS_OPTIONS } from "@/lib/games/missing-link/engine";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Three movies, one link", body: "Three Telugu movies (2000 onwards) share someone: an actor, the director or the music director. Type who it is on the keys below." },
  {
    title: "Help costs points",
    body: `Naming the link is worth ${START_POINTS}. A clue (link type, a fourth movie, or the initials) costs ${CLUE_COST}. Still stuck? Pick from four names for ${CHOICES_COST}. Wrong guesses are free.`,
  },
  { title: "Steal it", body: "Playing in teams? Out of time, and the next team gets one steal: half the time, starting at half the points, with every clue still showing." },
];

export function SetupScreen({ initialTeams, initialSeconds, initialFilms, pool, starting, error, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(initialSeconds ?? DEFAULT_TURN_SECONDS);
  const [films, setFilms] = useState(initialFilms);
  return (
    <TeamSetup
      eyebrow="Connection game · Telugu movies"
      title={
        <>
          Missing
          {" "}
          <span className="text-accent-2">Link</span>
        </>
      }
      intro="Three Telugu movies, one person behind all of them. Find the missing link."
      rules={RULES}
      initialTeams={initialTeams}
      startDisabled={starting || !pool}
      startLabel={starting ? "Finding a link…" : !pool ? "Loading movies…" : undefined}
      onStart={(drafts) => onStart(drafts, { turnSeconds, films })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={pool?.source === "online" ? pool.movies : null} />
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">A steal gets half of it.</p>
          </div>
          <TimePicker
            labelledBy="timer-heading"
            value={turnSeconds}
            onChange={setTurnSeconds}
            options={TURN_SECONDS_OPTIONS}
            className="w-full sm:w-auto sm:min-w-80"
          />
        </div>
        {error ? (
          <p role="alert" className="rounded-2xl border border-miss/40 px-4 py-3 text-sm font-medium text-miss">
            {error}
          </p>
        ) : null}
      </section>
    </TeamSetup>
  );
}

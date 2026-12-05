"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { CHOICES_COST, CLUE_COST, DEFAULT_TURN_SECONDS, START_POINTS, TURN_SECONDS_OPTIONS } from "@/lib/games/missing-link/engine";

const RULES = [
  { title: "Three movies, one link", body: "Three Telugu movies (2000 onwards) share someone: an actor, the director or the music director. Type who it is on the keys below." },
  {
    title: "Help costs points",
    body: `Naming the link is worth ${START_POINTS}. A clue (link type, a fourth movie, or the initials) costs ${CLUE_COST}. Still stuck? Pick from four names for ${CHOICES_COST}. Wrong guesses are free.`,
  },
  { title: "Steal it", body: "Playing in teams? Out of time, and the next team gets one steal: half the time, starting at half the points, with every clue still showing." },
];

export function SetupScreen({ initialTeams, initialSeconds, pool, starting, error, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(initialSeconds ?? DEFAULT_TURN_SECONDS);
  return (
    <TeamSetup
      eyebrow="Connection game · Telugu movies"
      title={
        <>
          Missing
          <br />
          <span className="text-accent-2">Link</span> <span aria-hidden="true">🔗</span>
        </>
      }
      intro="Three Telugu movies, one person behind all of them. Find the missing link."
      rules={RULES}
      initialTeams={initialTeams}
      startDisabled={starting || !pool}
      startLabel={starting ? "Finding a link…" : !pool ? "Loading movies…" : undefined}
      onStart={(drafts) => onStart(drafts, { turnSeconds })}
    >
      <section className="card flex flex-col gap-5 rounded-[1.75rem] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-xl font-bold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">A steal gets half of it.</p>
          </div>
          <Segmented
            labelledBy="timer-heading"
            value={turnSeconds}
            onChange={setTurnSeconds}
            options={TURN_SECONDS_OPTIONS.map((seconds) => ({ value: seconds, label: `${seconds}s` }))}
            className="w-full sm:w-auto sm:min-w-64"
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

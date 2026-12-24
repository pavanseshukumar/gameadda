"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import { DEFAULT_TURN_SECONDS, GUESS_COST, HINT_COST, POT_START, TURN_SECONDS_OPTIONS } from "@/lib/games/hot-and-cold/engine";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  {
    title: "Take a reading",
    body: "There’s a secret Telugu movie (2000 onwards). Guess any Telugu movie and see how hot it is: shared director, cast, music, year and genre all warm it up.",
  },
  { title: "Follow the heat", body: "Every guess stays on the board with what it shares. Teams take turns, one guess each, building on each other’s readings." },
  {
    title: "Grab the pot",
    body: `Name the secret to win the pot: ${POT_START}, minus ${GUESS_COST} per guess and ${HINT_COST} per hint along the way.`,
  },
];

/**
 * @param {{ pool: import("@/lib/games/hot-and-cold/pool").HotColdPool | null, starting: boolean, error: string | null }} props
 */
export function SetupScreen({ initialTeams, initialSeconds, initialFilms, pool, starting, error, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(initialSeconds ?? DEFAULT_TURN_SECONDS);
  const [films, setFilms] = useState(initialFilms);
  const poolLabel = !pool
    ? "loading movies…"
    : pool.source === "unavailable"
      ? "movies unavailable"
      : `${pool.movies.length.toLocaleString()} movies`;

  return (
    <TeamSetup
      eyebrow={`Deduction game · ${poolLabel}`}
      title={
        <>
          Hot <span className="text-accent-2">&amp;</span>
          {" "}
          Cold
        </>
      }
      intro="Find the secret Telugu movie by feel. Every guess gets a temperature. Follow the heat."
      rules={RULES}
      initialTeams={initialTeams}
      startDisabled={starting || !pool}
      startLabel={starting ? "Picking a secret…" : !pool ? "Loading movies…" : undefined}
      onStart={(drafts) => onStart(drafts, { turnSeconds, films })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={pool?.source === "online" ? pool.secretIds : null} />
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">Seconds each team gets to make its guess.</p>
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
          <p role="alert" className="rounded-2xl border border-miss/40 bg-miss/10 px-4 py-3 text-sm">
            {error}
          </p>
        ) : null}
      </section>
    </TeamSetup>
  );
}

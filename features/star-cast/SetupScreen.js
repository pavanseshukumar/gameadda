"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import { DEFAULT_TURN_SECONDS, TURN_SECONDS_OPTIONS } from "@/lib/games/star-cast/engine";
import { COPY } from "./copy";
import { TimePicker } from "@/components/ui/TimePicker";

export function SetupScreen({ mode, initialTeams, initialSeconds, initialFilms, pool, starting, error, onStart }) {
  const copy = COPY[mode];
  const [turnSeconds, setTurnSeconds] = useState(initialSeconds ?? DEFAULT_TURN_SECONDS);
  const [films, setFilms] = useState(initialFilms);
  const loading = !pool;

  return (
    <TeamSetup
      eyebrow={pool?.source === "online" ? `${copy.eyebrow} · ${pool.secretIds.length} films` : copy.eyebrow}
      title={
        <>
          {copy.titleTop}
          {" "}
          <span className="text-accent-2">{copy.titleBottom}</span>
        </>
      }
      intro={copy.intro}
      rules={copy.rules}
      initialTeams={initialTeams}
      startDisabled={starting || loading}
      startLabel={starting ? "Picking a movie…" : loading ? "Loading movies…" : undefined}
      onStart={(drafts) => onStart(drafts, { turnSeconds, films })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={pool?.source === "online" ? pool.secretIds : null} />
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

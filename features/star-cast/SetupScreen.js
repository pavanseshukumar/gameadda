"use client";

import { useState } from "react";
import { TeamSetup } from "@/components/game/TeamSetup";
import { Segmented } from "@/components/ui/Controls";
import { DEFAULT_TURN_SECONDS, TURN_SECONDS_OPTIONS } from "@/lib/games/star-cast/engine";
import { COPY } from "./copy";

export function SetupScreen({ mode, initialTeams, initialSeconds, pool, starting, error, onStart }) {
  const copy = COPY[mode];
  const [turnSeconds, setTurnSeconds] = useState(initialSeconds ?? DEFAULT_TURN_SECONDS);
  const loading = !pool;

  return (
    <TeamSetup
      eyebrow={pool?.source === "online" ? `${copy.eyebrow} · ${pool.secretIds.length} films` : copy.eyebrow}
      title={
        <>
          {copy.titleTop}
          <br />
          <span className="text-accent-2">{copy.titleBottom}</span> <span aria-hidden="true">{copy.emoji}</span>
        </>
      }
      intro={copy.intro}
      rules={copy.rules}
      initialTeams={initialTeams}
      startDisabled={starting || loading}
      startLabel={starting ? "Picking a movie…" : loading ? "Loading movies…" : undefined}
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

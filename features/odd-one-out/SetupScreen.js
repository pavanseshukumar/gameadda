"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import { DEFAULT_TURN_SECONDS, HINT_COST, LINK_BONUS, SPOT_END, SPOT_START, TURN_SECONDS_OPTIONS } from "@/lib/games/odd-one-out/engine";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Four movies", body: "Three Telugu movies (2000 onwards) share someone: the director, the music director or a lead actor. The fourth doesn't." },
  {
    title: "One tap",
    body: `Tap the odd one out. It's worth ${SPOT_START} at the start, sliding to ${SPOT_END}. A wrong tap scores nothing. Not sure who links them? A hint tells you the role, for ${HINT_COST}.`,
  },
  { title: "Bonus", body: `Spotted it? Pick what the other three share from four names for +${LINK_BONUS}. Teams take turns, a fresh four each.` },
];

export function SetupScreen({ initialTeams, initialSeconds, initialFilms, pool, starting, error, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(initialSeconds ?? DEFAULT_TURN_SECONDS);
  const [films, setFilms] = useState(initialFilms);
  return (
    <TeamSetup
      eyebrow="Movie game · Telugu movies"
      title={
        <>
          Odd One
          {" "}
          <span className="text-accent-2">Out</span>
        </>
      }
      intro="Four Telugu movies. Three share a director, a composer or a star. Spot the one that doesn't."
      rules={RULES}
      initialTeams={initialTeams}
      startDisabled={starting || !pool}
      startLabel={starting ? "Dealing four movies…" : !pool ? "Loading movies…" : undefined}
      onStart={(drafts) => onStart(drafts, { turnSeconds, films })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={pool?.source === "online" ? pool.movies : null} />
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">The faster the tap, the more it&rsquo;s worth.</p>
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

"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import {
  CLUE_COST,
  DEFAULT_TURN_SECONDS,
  STAGE_POINTS,
  TURN_SECONDS_OPTIONS,
} from "@/lib/games/pixel-poster/engine";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "Squint", body: "A Telugu movie poster (2000 onwards) is cut into shuffled, blurred tiles. Halfway through your turn it clears up a lot." },
  {
    title: "Guess early",
    body: `Type as many guesses as you like. Naming it is worth ${STAGE_POINTS[0]} at first, dropping to ${STAGE_POINTS.at(-1)} when it’s clearest. Stuck? Pick a clue (year, starring, director or music) for ${CLUE_COST} each.`,
  },
  { title: "Steal it", body: "Playing in teams? Out of time, and the next team gets one steal on the clearest poster: half the time, and its points start at half and drop as it goes." },
];

/**
 * @param {{
 *   pool: import("@/lib/games/pixel-poster/pool").PosterPool | null,
 *   starting: boolean,
 *   error: string | null,
 * }} props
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
      eyebrow={`Picture game · ${poolLabel}`}
      title={
        <>
          Poster
          {" "}
          <span className="text-accent-2">Puzzle</span>
        </>
      }
      intro="Name the Telugu movie from a poster you can barely make out. The longer you stare, the less it’s worth."
      rules={RULES}
      initialTeams={initialTeams}
      startDisabled={starting}
      startLabel={starting ? "Finding a poster…" : undefined}
      onStart={(drafts) => onStart(drafts, { turnSeconds, films })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={pool?.source === "online" ? pool.movies : null} />
        <Choice
          id="timer"
          title="Turn timer"
          description="The poster clears up halfway through."
          options={TURN_SECONDS_OPTIONS}
          value={turnSeconds}
          onChange={setTurnSeconds}
        />
        {error ? (
          <p role="alert" className="rounded-2xl border border-miss/40 bg-miss/10 px-4 py-3 text-sm">
            {error}
          </p>
        ) : null}
      </section>
    </TeamSetup>
  );
}

function Choice({ id, title, description, options, value, onChange }) {
  const headingId = `${id}-heading`;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-1">
      <div>
        <h2 id={headingId} className="font-display text-lg font-semibold tracking-tight">
          {title}
        </h2>
        <p className="text-sm text-muted">{description}</p>
      </div>
      <TimePicker
        labelledBy={headingId}
        value={value}
        onChange={onChange}
        options={options}
        className="w-full sm:w-auto sm:min-w-80"
      />
    </div>
  );
}

"use client";

import { useState } from "react";
import { FilmSetPicker } from "@/components/game/FilmSetPicker";
import { TeamSetup } from "@/components/game/TeamSetup";
import { useNight } from "@/lib/games/game-night/useNight";
import { Segmented } from "@/components/ui/Controls";
import { DEFAULT_LIST_SIZE, FIRST_FINISH_BONUS, LIST_SIZE_OPTIONS, POINTS_PER_HIDDEN, TURN_SECONDS_OPTIONS } from "@/lib/games/fill-the-film/engine";
import { TimePicker } from "@/components/ui/TimePicker";

const RULES = [
  { title: "A chain of movies", body: "Every team gets its own list of Telugu movies (2000 onwards) as blanks, played top to bottom. Each movie starts with the last letter of the one above it." },
  { title: "Guess or ask", body: "Type the movie you’re on straight into its blanks. Right, and you go on to the next. Wrong, a letter (you pick which blank), a clue or giving up, and the turn passes." },
  {
    title: "Score",
    body: `A movie is worth ${POINTS_PER_HIDDEN} for every letter still hidden when you solve it. First team to clear its list gets +${FIRST_FINISH_BONUS}.`,
  },
];

/** @param {{ pool: import("@/lib/games/jumble-rumble/moviePool").MoviePool | null, starting: boolean }} props */
export function SetupScreen({ initialTeams, initialSettings, pool, starting, onStart }) {
  const [listSize, setListSize] = useState(LIST_SIZE_OPTIONS.includes(initialSettings.listSize) ? initialSettings.listSize : DEFAULT_LIST_SIZE);
  const { turns } = useNight();
  const [turnSeconds, setTurnSeconds] = useState(initialSettings.turnSeconds);
  const [films, setFilms] = useState(initialSettings.films);
  const poolLabel = !pool
    ? "loading movies…"
    : `${pool.movies.length.toLocaleString()} movies`;

  return (
    <TeamSetup
      eyebrow={`Movie game · ${poolLabel}`}
      title={
        <>
          Fill the
          {" "}
          <span className="text-accent-2">Film</span>
        </>
      }
      intro="Each team gets a list of Telugu movie titles with the letters blanked out. Fill them in, one movie at a time."
      rules={RULES}
      initialTeams={initialTeams}
      startDisabled={starting}
      startLabel={starting ? "Dealing the lists…" : "Deal the lists"}
      onStart={(drafts) => onStart(drafts, { listSize: turns ?? listSize, turnSeconds, films })}
    >
      <section className="card flex flex-col gap-6 rounded-2xl p-4 sm:p-6">
        <FilmSetPicker value={films} onChange={setFilms} films={pool?.movies} />
        {turns ? null : (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-line px-1 pt-5">
            <div>
              <h2 id="size-heading" className="font-display text-lg font-semibold tracking-tight">
                Movies per team
              </h2>
              <p className="text-sm text-muted">Longer lists, longer game.</p>
            </div>
            <Segmented
              labelledBy="size-heading"
              value={listSize}
              onChange={setListSize}
              options={LIST_SIZE_OPTIONS.map((n) => ({ value: n, label: String(n) }))}
              className="w-full sm:w-auto sm:min-w-64"
            />
          </div>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1 not-first:border-t-2 not-first:border-dashed not-first:border-line not-first:pt-5">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Turn timer
            </h2>
            <p className="text-sm text-muted">Restarts after every right answer. Time up passes the turn.</p>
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

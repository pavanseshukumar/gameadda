"use client";

import { useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, linkPhrase, selectFilm, selectTeam } from "@/lib/games/odd-one-out/engine";
import { FilmGrid } from "./FilmGrid";

export function RoundCompleteScreen({ state, dispatch, onNextRound, loadingNext, error }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const puzzle = state.puzzle;
  const result = state.roundResult;
  const team = selectTeam(state, result?.teamId);
  const solved = result?.outcome === "solved" && team;
  const linked = solved && result.linkPoints > 0;
  const odd = selectFilm(state, puzzle.oddId);
  const picked = result?.linkId ? puzzle.choices.find((c) => c.id === result.linkId) : null;
  const others = puzzle.answers.filter((p) => p.id !== puzzle.link.id);

  const title = solved
    ? linked
      ? "Spot on, twice!"
      : "Spotted it!"
    : result?.outcome === "wrong"
      ? "Not that one"
      : result?.outcome === "revealed"
        ? "Round given up"
        : "Time’s up";

  const detail = solved
    ? linked
      ? `${team.name} found the odd one and named the link.`
      : picked
        ? `${team.name} found the odd one, but it wasn’t “${linkPhrase(picked)}”.`
        : `${team.name} found the odd one, but ran out of time on the bonus.`
    : result?.outcome === "wrong"
      ? `${selectFilm(state, result.pickedId)?.title ?? "That one"} belongs with the others.`
      : result?.outcome === "revealed"
        ? "You gave up on this one, so no points this round."
        : "No tap in time. No points this round.";

  return (
    <GameShell teamColor={team?.color ?? "#64748b"}>
      {solved ? <Confetti /> : null}

      <section className="relative pt-6 text-center sm:pt-10">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">Round {state.round} complete</p>
        <h1 className="anim-rise mt-4 font-display text-[clamp(2.1rem,7vw,3.75rem)] font-extrabold leading-none tracking-[-0.03em]">
          {solved && state.teams.length > 1 ? (
            <>
              {team.name} <span style={{ color: teamText(team.color) }}>{linked ? "nailed it!" : "spotted it!"}</span>
            </>
          ) : (
            title
          )}
        </h1>
        <p className="anim-rise mx-auto mt-3 max-w-md text-muted">{detail}</p>
      </section>

      <section className="card anim-rise relative mt-8 rounded-[2rem] p-5 text-center sm:p-8" style={{ animationDelay: "120ms" }}>
        <FilmGrid films={puzzle.films} oddId={puzzle.oddId} pickedId={result?.pickedId} />
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-subtle">The other three are all</p>
        <p className="mt-2 font-display text-[clamp(1.5rem,5vw,2.25rem)] font-extrabold leading-tight tracking-tight [overflow-wrap:anywhere]">
          {linkPhrase(puzzle.link)}
        </p>
        {others.length ? <p className="mt-2 text-sm text-muted">Also shared: {others.map(linkPhrase).join(", ")}</p> : null}
        {odd ? <p className="mt-2 text-sm text-subtle">{odd.title} isn&rsquo;t.</p> : null}
      </section>

      {solved ? (
        <section className="anim-rise relative mt-6" style={{ animationDelay: "240ms" }} aria-label="Points this round">
          <div className="grid grid-cols-3 gap-2 text-center sm:gap-3">
            <PointsCell label="Spot" value={`+${result.spotPoints}`} />
            <PointsCell label="Link" value={result.linkPoints ? `+${result.linkPoints}` : "0"} tone={result.linkPoints ? undefined : "miss"} />
            <PointsCell label="Won" value={`+${result.points}`} tone="accent" />
          </div>
        </section>
      ) : null}

      <section className="relative mt-8" aria-labelledby="standings-heading">
        <h2 id="standings-heading" className="mb-3 px-1 font-display text-xl font-bold tracking-tight">
          Standings
        </h2>
        <Scoreboard variant="ranked" teams={state.teams} roundPoints={solved ? { [team.id]: result.points } : {}} />
      </section>

      {error ? (
        <p role="alert" className="mt-6 rounded-2xl border border-miss/40 bg-miss/10 px-4 py-3 text-center text-sm">
          {error}
        </p>
      ) : null}

      <div className="relative mt-8 flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" autoFocus className="btn btn-primary h-14 text-base sm:h-16 sm:flex-1 sm:text-lg" onClick={onNextRound} disabled={loadingNext}>
          {loadingNext ? "Dealing four movies…" : "Next round"} <ArrowRightIcon size={20} />
        </button>
        <button type="button" className="btn btn-secondary h-14 px-8 text-base sm:h-16" onClick={() => setConfirmEnd(true)}>
          <FlagIcon size={18} /> Finish game
        </button>
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="Finish the game?"
        body="See the final standings and crown the champion."
        confirmLabel="Show results"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}

function PointsCell({ label, value, tone }) {
  return (
    <div className="card rounded-2xl px-2 py-3">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-subtle">{label}</p>
      <p className={`mt-1 font-display text-2xl font-bold tabular-nums ${tone === "miss" ? "text-miss" : tone === "accent" ? "text-accent-3" : ""}`}>{value}</p>
    </div>
  );
}

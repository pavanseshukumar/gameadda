"use client";

import { useState } from "react";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon } from "@/components/ui/icons";
import { ACTIONS, TWISTS, selectLastRound, selectPlayer, selectStandings } from "@/lib/games/stop-at-ten/engine";
import { missText, seconds } from "./format";

/** The round, revealed: everyone's stop on a line around the target, then points. */
export function RevealScreen({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const last = selectLastRound(state);
  const { targetMs, twist, results } = last;
  const lastRound = state.round >= state.settings.rounds;
  const solo = state.players.length === 1;
  const best = selectPlayer(state, results[0].playerId);
  // The line spans at least ±2 s, wider if someone was way off.
  const span = Math.max(2000, ...results.map((r) => r.errorMs)) * 1.1;

  return (
    <GameShell teamColor={best.color} right={<EndGameButton onClick={() => setConfirmEnd(true)} />}>
      <section className="pt-4 text-center sm:pt-8">
        <p className="anim-rise text-xs font-semibold uppercase tracking-[0.2em] text-subtle">
          Round {state.round} of {state.settings.rounds} · {TWISTS[twist].label}
        </p>
        <h1 className="anim-rise mt-3 font-display text-[clamp(2rem,8vw,3.25rem)] font-extrabold leading-tight tracking-tight">
          {solo ? (
            <>
              {seconds(results[0].elapsedMs)} <span className="text-muted">s</span>
            </>
          ) : (
            <>
              <span style={{ color: best.color }}>{best.name}</span> {results[0].bullseye ? "hits the bullseye!" : "was closest"}
            </>
          )}
        </h1>
        <p className="anim-rise mt-2 text-muted">
          Target {seconds(targetMs)} s{solo ? ` · ${missText(results[0].elapsedMs, targetMs)}` : ""}
          {solo && results[0].bullseye ? " · Bullseye!" : ""}
        </p>
      </section>

      <section className="card anim-rise mt-6 rounded-[2rem] px-4 pb-4 pt-5 sm:px-6" style={{ animationDelay: "80ms" }} aria-label="Everyone’s stop">
        <div className="relative mx-2 h-16" aria-hidden="true">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-well" />
          <div className="watch-mark absolute left-1/2 top-0 h-full w-0.5 -translate-x-1/2" />
          <span className="absolute -bottom-1 left-0 text-[0.65rem] font-semibold text-subtle">early</span>
          <span className="absolute -bottom-1 right-0 text-[0.65rem] font-semibold text-subtle">late</span>
          {results.map((r, i) => {
            const p = selectPlayer(state, r.playerId);
            const x = 50 + ((r.elapsedMs - targetMs) / span) * 50;
            return (
              <span
                key={r.playerId}
                className="watch-dot anim-rise absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{ left: `${x}%`, background: p.color, animationDelay: `${200 + i * 120}ms` }}
              />
            );
          })}
        </div>

        <ol className="mt-4 divide-y divide-line">
          {results.map((r) => {
            const p = selectPlayer(state, r.playerId);
            return (
              <li key={r.playerId} className="flex items-center justify-between gap-3 py-2.5">
                <span className="flex min-w-0 items-center gap-2">
                  {!solo ? <span className="w-5 text-right text-sm font-bold text-subtle tabular-nums">{r.place}.</span> : null}
                  <span className="size-3 shrink-0 rounded-full" style={{ background: p.color }} aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="block truncate font-bold">{p.name}</span>
                    <span className="block text-xs text-subtle">
                      {missText(r.elapsedMs, targetMs)}
                      {r.bullseye ? " · Bullseye!" : ""}
                    </span>
                  </span>
                </span>
                <span className="flex shrink-0 items-baseline gap-3">
                  <span className="watch-digits text-lg tabular-nums">{seconds(r.elapsedMs)}</span>
                  {!solo ? <span className="w-9 text-right font-display font-bold tabular-nums text-accent">+{r.points}</span> : null}
                </span>
              </li>
            );
          })}
        </ol>
      </section>

      {!solo ? (
        <section className="anim-rise mt-4 flex flex-wrap justify-center gap-2" style={{ animationDelay: "160ms" }} aria-label="Scores">
          {selectStandings(state).map((p) => (
            <span key={p.id} className="rounded-full bg-panel px-3 py-1 text-sm font-bold shadow-sm">
              <span style={{ color: p.color }}>{p.name}</span> <span className="tabular-nums">{p.score}</span>
            </span>
          ))}
        </section>
      ) : null}

      <div className="dock mt-6">
        <button type="button" autoFocus className="btn btn-primary h-14 w-full text-base sm:h-16 sm:text-lg" onClick={() => dispatch({ type: ACTIONS.NEXT_ROUND, random: Math.random() })}>
          {lastRound ? "Final results" : "Next round"} <ArrowRightIcon size={20} />
        </button>
      </div>

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="The scores so far stand."
        confirmLabel="End game"
        tone="danger"
        onCancel={() => setConfirmEnd(false)}
        onConfirm={() => {
          setConfirmEnd(false);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}

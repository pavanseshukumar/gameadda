"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Confetti } from "@/components/game/Confetti";
import { GameShell } from "@/components/game/GameShell";
import { Scoreboard } from "@/components/game/Scoreboard";
import { EndGameButton } from "@/components/game/EndGameButton";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, RefreshIcon, TrophyIcon } from "@/components/ui/icons";
import { startFresh } from "@/lib/games/core/createPersistentStore";
import { teamInk, teamText } from "@/lib/games/core/teams";
import { ACTIONS, PHASES, currentSlug, isDouble, selectChampions, selectTotals } from "@/lib/games/game-night/engine";
import { turnsFor, turnsText } from "@/lib/games/game-night/turns";
import { findGame } from "@/lib/games/registry";
import { GameTile } from "./GameTile";

/** Between games: the running score, what's next and what's been played. After the last one: the champion. */
export function NightScreen({ night, dispatch }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(null);
  // Play was tapped and the game's page is loading. Next keeps this page mounted but hidden: hiding clears it.
  const [leaving, setLeaving] = useState(false);
  useEffect(() => () => setLeaving(false), []);
  const finished = night.phase === PHASES.FINISHED;
  const totals = selectTotals(night);
  const champions = finished ? selectChampions(night) : [];
  const champion = champions.length === 1 ? champions[0] : null;
  const slug = currentSlug(night);
  const next = slug ? findGame(slug) : null;
  const last = night.results.at(-1);

  const resuming = night.started && !leaving;

  /** `setup`: stop at the game's own setup screen, for its rules and settings, instead of starting it. */
  const play = ({ setup = false } = {}) => {
    // A game left half-played before the night starts over; one already begun tonight resumes.
    if (!night.started) {
      startFresh(`gameadda:${slug}`);
      // The game's setup screen (TeamSetup) sees this and starts by itself.
      if (!setup) {
        setLeaving(true);
        dispatch({ type: ACTIONS.START_GAME, slug });
      }
    }
    router.push(next.href);
  };

  const headline = !finished
    ? night.results.length
      ? "The score so far"
      : "Ready to play?"
    : champion
      ? `${champion.name} ${/s$/i.test(champion.name) ? "win" : "wins"} the night!`
      : champions.length
        ? `${champions.map((t) => t.name).join(" & ")} share the night`
        : "No winner tonight";

  return (
    <GameShell gameBar={!champion} teamColor={champion?.color} right={finished ? null : <EndGameButton onClick={() => setConfirm("end")} />}>
      {champions.length ? <Confetti count={60} /> : null}

      <section className="relative pt-3 text-center sm:pt-6">
        {finished ? (
          <div
            className="anim-pop mx-auto mb-4 grid size-16 place-items-center rounded-2xl"
            style={{ color: champion ? teamInk(champion.color) : "var(--mark-ink)", background: champion?.color ?? "var(--accent)" }}
          >
            <TrophyIcon size={30} />
          </div>
        ) : null}
        <p className="text-sm font-medium text-subtle">
          Game night · {finished ? `${night.results.length} ${night.results.length === 1 ? "game" : "games"}` : `game ${night.results.length + 1} of ${night.games.length}`}
        </p>
        <h1 className="anim-rise mt-1 font-display text-title font-semibold text-balance">{headline}</h1>
      </section>

      {next ? (
        <section className="card anim-rise relative mt-5 flex flex-col gap-4 rounded-2xl p-4 sm:p-5" aria-labelledby="next-heading">
          <div className="flex items-center gap-4">
            <GameTile game={next} className="w-24 sm:w-32" />
            <div className="min-w-0">
              <p className="text-sm font-medium text-accent-3">{isDouble(night) ? "Last game, double points" : "Up next"} · {turnsText(slug, turnsFor(night.turns, slug))}</p>
              <h2 id="next-heading" className="font-display text-xl font-semibold leading-tight sm:text-2xl">
                {next.title}
              </h2>
              <p className="mt-1 text-sm leading-snug text-muted">{next.tagline}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button type="button" autoFocus className="btn btn-primary h-12 flex-1 text-base" onClick={() => play()}>
              {resuming ? "Back to the game" : "Play"} <ArrowRightIcon size={20} />
            </button>
            <button type="button" className="btn btn-secondary h-12 px-5 text-base" onClick={() => setConfirm("skip")}>
              Skip
            </button>
          </div>
          {resuming ? null : (
            <button type="button" className="btn btn-ghost -my-2 h-11 self-center px-4 text-sm" disabled={leaving} onClick={() => play({ setup: true })}>
              Rules and settings
            </button>
          )}
        </section>
      ) : null}

      <section className="relative mt-6" aria-labelledby="scores-heading">
        <h2 id="scores-heading" className="mb-3 px-1 font-display text-lg font-semibold tracking-tight">
          {finished ? "Final score" : "Night score"}
        </h2>
        <Scoreboard variant="ranked" teams={totals} roundPoints={finished ? {} : last?.points} gainedLabel="last game" />
      </section>

      <section className="relative mt-6" aria-labelledby="games-heading">
        <h2 id="games-heading" className="mb-3 px-1 font-display text-lg font-semibold tracking-tight">
          {finished ? "Who won what" : "Tonight’s games"}
        </h2>
        <ol className="card divide-y divide-line rounded-2xl px-3.5">
          {night.games.slice(0, finished ? night.results.length : undefined).map((g, i) => {
            const game = findGame(g);
            const result = night.results[i];
            const winners = (result?.winners ?? []).map((id) => night.teams.find((t) => t.id === id)).filter(Boolean);
            return (
              <li key={g} className={`flex items-center gap-3 py-2.5 ${!result && g !== slug ? "opacity-70" : ""}`} aria-current={g === slug ? "step" : undefined}>
                <GameTile game={game} className="w-12" />
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block font-display font-semibold">{game.title}</span>
                  <span className="block text-sm">
                    {result ? (
                      winners.length ? (
                        winners.map((t, k) => (
                          <span key={t.id}>
                            {k ? " & " : ""}
                            <span className="font-medium" style={{ color: teamText(t.color) }}>
                              {t.name}
                            </span>
                          </span>
                        ))
                      ) : (
                        <span className="text-subtle">Nobody scored</span>
                      )
                    ) : (
                      <span className="text-subtle">{turnsText(g, turnsFor(night.turns, g))}</span>
                    )}
                  </span>
                </span>
                {result ? (
                  <span className="shrink-0 font-display font-semibold tabular-nums">{winners.length ? `+${result.points[winners[0].id]}` : "0"}</span>
                ) : night.finale && i === night.games.length - 1 ? (
                  <span className="chip shrink-0 px-2.5 py-1 text-xs font-medium">Double</span>
                ) : null}
              </li>
            );
          })}
        </ol>
      </section>

      {finished ? (
        <div className="relative mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <button type="button" autoFocus className="btn btn-primary h-12 text-base sm:flex-1" onClick={() => dispatch({ type: ACTIONS.NEW_NIGHT })}>
            <RefreshIcon size={20} /> New game night
          </button>
          <Link href="/" className="btn btn-secondary h-12 px-8 text-base">
            All games
          </Link>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirm === "skip"}
        title={next ? `Skip ${next.title}?` : "Skip this game?"}
        body="It comes off tonight’s list, and nobody gets points for it."
        confirmLabel="Skip it"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          dispatch({ type: ACTIONS.SKIP_GAME });
        }}
      />
      <ConfirmDialog
        open={confirm === "end"}
        title="End the night?"
        body={night.results.length ? "Whoever is ahead now wins the night." : "Nothing has been played yet, so there’s no score to keep."}
        confirmLabel="End the night"
        tone="danger"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          setConfirm(null);
          dispatch({ type: ACTIONS.END_NIGHT });
        }}
      />
    </GameShell>
  );
}

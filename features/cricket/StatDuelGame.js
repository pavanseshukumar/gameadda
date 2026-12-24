"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { teamText } from "@/lib/games/core/teams";
import { CREDIT, formatCount, getPlayer } from "@/lib/games/cricket/players";
import {
  ACTIONS,
  CALL_POINTS,
  MAX_STREAK,
  PHASES,
  selectActiveTeam,
  selectNextTeam,
  statOf,
  valueOf,
} from "@/lib/games/cricket/statDuel";
import { statDuelStore } from "@/lib/games/cricket/statDuelStore";
import { TeamSetup } from "@/components/game/TeamSetup";
import { GameShell } from "@/components/game/GameShell";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { ReadyCard } from "@/components/game/ReadyCard";
import { FinalResults } from "@/components/game/FinalResults";
import { Confetti } from "@/components/game/Confetti";
import { EndGameButton } from "@/components/game/EndGameButton";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon } from "@/components/ui/icons";

/**
 * Stat Duel: higher or lower on IPL career numbers (lib/games/cricket/statDuel.js).
 * One stat a turn; call More or Fewer for the next player until a wrong call.
 */

const RULES = [
  { title: "One stat a turn", body: "Each turn is about one IPL career number: runs, sixes, wickets, catches… One player's number is showing." },
  { title: "More or fewer?", body: `Has the next player got more or fewer? Right calls are +${CALL_POINTS} each, and his number becomes the one to beat.` },
  { title: "Until you miss", body: `Keep calling until you get one wrong, or ${MAX_STREAK} in a row. Then pass the phone.` },
];

/** "More" / "Fewer" for counts; "Higher" / "Lower" for a top score. */
const callWords = (stat) => (stat.key === "hs" ? ["Higher", "Lower"] : ["More", "Fewer"]);

export function StatDuelGame() {
  const [state, dispatch] = useGameStore(statDuelStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }
  if (state.phase === PHASES.SETUP) {
    return (
      <TeamSetup
        eyebrow="Cricket game · IPL"
        title={
          <>
            Stat
            <br />
            <span className="text-accent-2">Duel</span>
          </>
        }
        intro="Two IPL players, one career number. Has the next one got more or fewer?"
        rules={RULES}
        initialTeams={state.teams}
        onStart={(drafts) => dispatch({ type: ACTIONS.START_GAME, teams: drafts, seed: Math.random() })}
      >
        <p className="px-1 text-center text-xs text-subtle">{CREDIT}</p>
      </TeamSetup>
    );
  }
  if (state.phase === PHASES.FINISHED) {
    return <FinalResults teams={state.teams} rounds={state.round} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
  }
  return <Play state={state} dispatch={dispatch} />;
}

/* ------------------------------------------------------------------ */

function Play({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const team = selectActiveTeam(state);
  const solo = state.teams.length === 1;
  const stat = statOf(state.statKey);
  const [more, fewer] = callWords(stat);

  // Laptop keys: Enter starts / moves on; ↑ or M for more, ↓ or F for fewer.
  const onKeyDown = useEffectEvent((e) => {
    if (confirmEnd || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable], button")) return;
    const k = e.key.toLowerCase();
    if (state.phase === PHASES.READY && k === "enter") dispatch({ type: ACTIONS.START_TURN });
    else if (state.phase === PHASES.CALLING && (k === "arrowup" || k === "m" || k === "h")) dispatch({ type: ACTIONS.CALL, guess: "more" });
    else if (state.phase === PHASES.CALLING && (k === "arrowdown" || k === "f" || k === "l")) dispatch({ type: ACTIONS.CALL, guess: "fewer" });
    else if (state.phase === PHASES.REVEAL && k === "enter") dispatch({ type: ACTIONS.CONTINUE, seed: Math.random() });
    else if (state.phase === PHASES.TURN_OVER && k === "enter") dispatch({ type: ACTIONS.NEXT_TURN, seed: Math.random() });
  });
  useEffect(() => {
    const handler = (e) => onKeyDown(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const roundPoints = state.phase === PHASES.TURN_OVER && state.streak ? { [team.id]: state.streak * CALL_POINTS } : {};

  return (
    <GameShell
      teamColor={team.color}
      right={
        <>
          <span className="mr-0.5 whitespace-nowrap chip px-3 py-1.5 text-sm font-semibold tabular-nums">
            <span className="hidden min-[360px]:inline">Round </span>
            {state.round}
          </span>
          <EndGameButton onClick={() => setConfirmEnd(true)} />
        </>
      }
    >
      <Scoreboard teams={state.teams} activeTeamId={state.phase === PHASES.TURN_OVER ? null : team.id} roundPoints={roundPoints} />

      {state.phase === PHASES.READY ? (
        <ReadyCard team={team} solo={solo} eyebrow={`Round ${state.round}`} seconds={0} onStart={() => dispatch({ type: ACTIONS.START_TURN })}>
          <p className="mt-4 text-sm text-muted">
            This turn: <strong className="text-foreground">{stat.label}</strong>. Call {more.toLowerCase()} or {fewer.toLowerCase()} until you miss, +{CALL_POINTS} a call.
          </p>
        </ReadyCard>
      ) : state.phase === PHASES.TURN_OVER ? (
        <TurnOver state={state} dispatch={dispatch} />
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-3 sm:mt-5">
            <TurnIndicator solo={solo} team={team} hint={state.phase === PHASES.CALLING ? `${more} or ${fewer.toLowerCase()}?` : state.lastCall?.correct ? "Right!" : "Wrong!"} />
            <p className="shrink-0 text-right leading-none">
              <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-subtle">Streak</span>
              <span key={state.streak} className="anim-pop inline-block font-display text-3xl font-bold tabular-nums text-accent-3">
                {state.streak}
              </span>
            </p>
          </div>

          <h1 className="mt-4 text-center font-display text-xl font-bold tracking-tight sm:text-2xl">
            {stat.key === "hs" ? "Whose highest IPL score is higher?" : `Who has more ${stat.label}?`}
          </h1>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <PlayerCard id={state.shownId} statKey={state.statKey} unit={stat.unit} shown />
            <PlayerCard
              id={state.hiddenId}
              statKey={state.statKey}
              unit={stat.unit}
              shown={state.phase === PHASES.REVEAL}
              verdict={state.phase === PHASES.REVEAL ? (state.lastCall.correct ? "right" : "wrong") : null}
            />
          </div>

          {state.phase === PHASES.CALLING ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button type="button" className="btn btn-primary h-16 text-lg" onClick={() => dispatch({ type: ACTIONS.CALL, guess: "more" })}>
                ▲ {more}
              </button>
              <button type="button" className="btn btn-secondary h-16 text-lg" onClick={() => dispatch({ type: ACTIONS.CALL, guess: "fewer" })}>
                ▼ {fewer}
              </button>
              <p className="col-span-2 text-center text-xs text-subtle">
                Than {getPlayer(state.shownId)?.name}&rsquo;s {formatCount(valueOf(state.shownId, state.statKey))}?
              </p>
            </div>
          ) : (
            <div className="mt-4">
              {state.lastCall.correct ? <Confetti /> : null}
              <button type="button" autoFocus className="btn btn-primary h-14 w-full text-base" onClick={() => dispatch({ type: ACTIONS.CONTINUE, seed: Math.random() })}>
                {state.lastCall.correct ? (state.streak >= MAX_STREAK ? `${MAX_STREAK} in a row! Bank it` : `Right! +${CALL_POINTS} · Next player`) : "Wrong! End turn"}
                <ArrowRightIcon size={20} />
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="We’ll skip to the final standings. Points already won stay."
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

function PlayerCard({ id, statKey, unit, shown, verdict = null }) {
  const player = getPlayer(id);
  const value = valueOf(id, statKey);
  const teams = player.teams.map(([team]) => team).join(", ");
  return (
    <section
      className="duel-card card anim-rise flex flex-col items-center gap-1 rounded-[1.75rem] p-5 text-center"
      data-verdict={verdict ?? undefined}
      aria-live={verdict ? "polite" : undefined}
    >
      <p className="font-display text-2xl font-extrabold leading-tight">{player.name}</p>
      <p className="text-xs text-muted">
        {teams} · {player.first === player.last ? player.first : `${player.first}–${player.last}`}
      </p>
      <p className="mt-2 font-display text-5xl font-bold tabular-nums" key={shown ? "shown" : "hidden"}>
        {shown ? <span className="anim-pop inline-block">{formatCount(value)}</span> : "?"}
      </p>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-subtle">{unit}</p>
    </section>
  );
}

function TurnOver({ state, dispatch }) {
  const team = selectActiveTeam(state);
  const next = selectNextTeam(state);
  const solo = state.teams.length === 1;
  const streak = state.streak;
  // This round so far, in play order.
  const order = state.teams.map((_, i) => state.teams[(state.activeTeamIndex - state.turnInRound + i + state.teams.length) % state.teams.length]);

  return (
    <>
      {streak >= 3 ? <Confetti /> : null}
      <section className="relative pt-5 text-center sm:pt-8">
        <h1 className="anim-rise font-display text-[clamp(2rem,7vw,3.5rem)] font-extrabold leading-none tracking-[-0.02em]" style={{ color: streak ? teamText(team.color) : "var(--miss)" }}>
          {streak ? `${streak} in a row!` : "Out first ball!"}
        </h1>
        <p className="anim-rise mt-2 text-muted">{streak ? `${solo ? "You" : team.name} scored +${streak * CALL_POINTS}.` : "No points this turn."}</p>
      </section>

      {solo ? null : (
        <section className="relative mt-6" aria-labelledby="round-heading">
          <h2 id="round-heading" className="mb-2 px-1 font-display text-xl font-bold tracking-tight">
            Round {state.round}
          </h2>
          <ul className="grid gap-2">
            {order.map((t) => {
              const r = state.roundResults[t.id];
              return (
                <li key={t.id} className="card flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
                  <span className="min-w-0 truncate font-semibold" style={{ color: teamText(t.color) }}>
                    {t.name}
                  </span>
                  <span className="shrink-0 text-sm tabular-nums">
                    {r ? (
                      <span className="font-display text-lg font-bold">{r.points ? `+${r.points}` : "0"}</span>
                    ) : (
                      <span className="text-subtle">{t.id === next?.id ? "Up next" : "Waiting"}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="relative mt-8 flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" autoFocus className="btn btn-primary h-14 text-base sm:h-16 sm:flex-1 sm:text-lg" onClick={() => dispatch({ type: ACTIONS.NEXT_TURN, seed: Math.random() })}>
          <span className="min-w-0 truncate">{next ? `Next: ${next.name}` : solo ? "Next turn" : `Start round ${state.round + 1}`}</span> <ArrowRightIcon size={20} />
        </button>
        <button type="button" className="btn btn-secondary h-14 px-8 text-base sm:h-16" onClick={() => dispatch({ type: ACTIONS.END_GAME })}>
          <FlagIcon size={18} /> Finish game
        </button>
      </div>
    </>
  );
}


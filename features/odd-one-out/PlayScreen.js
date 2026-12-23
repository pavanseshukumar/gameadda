"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { Countdown } from "@/components/game/Countdown";
import { ReadyCard, SoloScore } from "@/components/game/ReadyCard";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EndGameButton } from "@/components/game/EndGameButton";
import { BulbIcon, EyeIcon, PauseIcon } from "@/components/ui/icons";
import { useClock } from "@/lib/games/core/useClock";
import {
  ACTIONS,
  HINT_COST,
  LINK_BONUS,
  ROLE_LABEL,
  STEP,
  TURN,
  linkPhrase,
  remainingMs,
  selectActiveTeam,
  spotWorth,
} from "@/lib/games/odd-one-out/engine";
import { FilmGrid } from "./FilmGrid";
import { feedbackFromEvent } from "./feedback";

/** @param {{ state: any, dispatch: Function }} props */
export function PlayScreen({ state, dispatch }) {
  const [dialog, setDialog] = useState(null); // "reveal" | "end" | null
  const [held, setHeld] = useState(false);
  const team = selectActiveTeam(state);
  const puzzle = state.puzzle;
  const running = state.turn.status === TURN.RUNNING;
  const paused = state.turn.status === TURN.PAUSED;
  const showBoard = running || (held && paused);
  const solo = state.teams.length === 1;
  const now = useClock(running);
  const left = remainingMs(state, now);
  const totalMs = state.settings.turnSeconds * 1000;
  const spotting = state.step === STEP.SPOT;

  const act = (type, extra) => dispatch({ type, ...extra });
  const startTurn = () => act(ACTIONS.START_TURN, { now: Date.now() });
  const pause = () => act(ACTIONS.PAUSE, { now: Date.now() });

  const openDialog = (name) => {
    if (running) {
      pause();
      setHeld(true);
    }
    setDialog(name);
  };
  const cancelDialog = () => {
    setDialog(null);
    if (held) {
      setHeld(false);
      startTurn();
    }
  };
  const confirmDialog = (type) => {
    setDialog(null);
    setHeld(false);
    act(type);
  };

  const timedOut = running && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  // Pause when the tab is hidden or the screen unmounts mid-turn.
  const pauseIfRunning = useEffectEvent(() => {
    if (running) pause();
  });
  useEffect(() => {
    const onVisibility = () => document.visibilityState === "hidden" && pauseIfRunning();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      pauseIfRunning();
    };
  }, []);

  // Enter starts or resumes a turn.
  const onKeyDown = useEffectEvent((e) => {
    if (dialog || running || e.key !== "Enter") return;
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, button, [contenteditable]")) return;
    startTurn();
  });
  useEffect(() => {
    const handler = (e) => onKeyDown(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <GameShell
      teamColor={team.color}
      right={
        <>
          <span className="mr-0.5 whitespace-nowrap chip px-3 py-1.5 text-sm font-semibold tabular-nums">
            <span className="hidden min-[360px]:inline">Round </span>
            <span className="min-[360px]:hidden" aria-hidden="true">R</span>
            {state.round}
          </span>
          <button type="button" className="btn btn-ghost h-10 px-2 text-sm sm:px-3" onClick={pause} disabled={!running} aria-label="Pause timer">
            <PauseIcon size={18} />
            <span className="hidden md:inline">Pause</span>
          </button>
          <button type="button" className="btn btn-ghost h-10 px-2 text-sm sm:px-3" onClick={() => openDialog("reveal")} aria-label="Give up this round">
            <EyeIcon size={18} />
            <span className="hidden md:inline">Give up</span>
          </button>
          <EndGameButton onClick={() => openDialog("end")} />
        </>
      }
    >
      <FeedbackToast message={feedbackFromEvent(state, state.lastEvent)} />

      {solo ? null : <Scoreboard teams={state.teams} activeTeamId={team.id} />}

      {showBoard ? (
        <>
          <div className={solo ? "" : "mt-3 sm:mt-6"}>
            {solo ? (
              <SoloScore score={team.score} />
            ) : (
              <TurnIndicator team={team} hint={spotting ? "One tap. Make it count" : "Bonus question"} />
            )}
          </div>

          <section aria-label="Four movies" className="card mt-3 rounded-[1.5rem] p-4 sm:mt-5 sm:rounded-[2rem] sm:p-8">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex min-w-0 items-center gap-3">
                <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
                <div className="min-w-0">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-subtle sm:text-xs">
                    {spotting ? "Worth right now" : "Banked"}
                  </p>
                  <p className="font-display text-3xl font-extrabold tabular-nums text-accent-3 sm:text-4xl">
                    {spotting ? spotWorth(state, left) : state.spotPoints}
                  </p>
                </div>
              </div>
              {spotting ? (
                <button
                  type="button"
                  className="btn btn-secondary h-9 shrink-0 px-3 text-xs sm:text-sm"
                  onClick={() => act(ACTIONS.HINT)}
                  disabled={!running || state.hint}
                  aria-label={`Hint: what kind of person links the three. Costs ${HINT_COST} points`}
                >
                  <BulbIcon size={15} /> Hint <span className="text-miss">−{HINT_COST}</span>
                </button>
              ) : null}
            </div>

            <h2 className="mt-4 font-display text-xl font-bold tracking-tight sm:mt-6 sm:text-2xl">
              {spotting ? "Which one doesn’t belong?" : "Spotted! Now, what do the other three share?"}
            </h2>
            <p className="mt-1 min-h-5 text-sm text-muted" aria-live="polite">
              {spotting
                ? state.hint
                  ? `Three of them share ${ROLE_LABEL[puzzle.link.role]}.`
                  : "Three share a director, a music director or a lead actor. Tap the one that doesn’t."
                : `Get it right for +${LINK_BONUS} more.`}
            </p>

            <FilmGrid
              films={puzzle.films}
              className="mt-3 sm:mt-5"
              oddId={spotting ? null : puzzle.oddId}
              disabled={!running || !spotting}
              onPick={(filmId) => act(ACTIONS.PICK, { filmId, now: Date.now() })}
            />

            {spotting ? null : (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2" aria-label="What the three share">
                {puzzle.choices.map((choice) => (
                  <li key={`${choice.role}:${choice.id}`}>
                    <button
                      type="button"
                      className="btn btn-secondary min-h-14 w-full justify-start px-4 py-2 text-left text-sm sm:text-base"
                      disabled={!running}
                      onClick={() => act(ACTIONS.PICK_LINK, { linkId: choice.id })}
                    >
                      {linkPhrase(choice)}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : (
        <ReadyCard
          team={team}
          solo={solo}
          eyebrow={`Round ${state.round}`}
          paused={paused}
          pausedNote="The movies are hidden while paused."
          seconds={Math.ceil(left / 1000)}
          onStart={startTurn}
        >
          <FilmGrid films={puzzle.films} faceDown className="mx-auto mt-5 max-w-xs" />
          <p className="mt-4 text-sm text-muted">
            Four Telugu movies, one odd one out. You get one tap, then a bonus for naming the link.
          </p>
        </ReadyCard>
      )}

      <ConfirmDialog
        open={dialog === "reveal"}
        title="Give up this round?"
        body="The answer is revealed and nobody scores. The next round starts fresh."
        confirmLabel="Give up & reveal"
        onCancel={cancelDialog}
        onConfirm={() => confirmDialog(ACTIONS.GIVE_UP)}
      />
      <ConfirmDialog
        open={dialog === "end"}
        title="End the game?"
        body="We’ll skip to the final standings. This round won’t be finished."
        confirmLabel="End game"
        tone="danger"
        onCancel={cancelDialog}
        onConfirm={() => confirmDialog(ACTIONS.END_GAME)}
      />
    </GameShell>
  );
}

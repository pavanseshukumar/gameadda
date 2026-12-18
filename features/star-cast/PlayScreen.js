"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { Countdown } from "@/components/game/Countdown";
import { ReadyCard, SoloScore } from "@/components/game/ReadyCard";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { CluePicker } from "@/components/game/CluePicker";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GuessInput, useTypedGuess } from "@/components/game/TypedGuess";
import { BulbIcon, EyeIcon, PauseIcon, PlusIcon, RefreshIcon } from "@/components/ui/icons";
import { useClock } from "@/lib/games/core/useClock";
import { findPoolMovie, suggestTitles } from "@/lib/games/star-cast/pool";
import { toGuessMovie } from "@/lib/games/hot-and-cold/temperature";
import {
  ACTIONS,
  CLUE_COST,
  READING_COST,
  STAR_COST,
  TURN,
  costFor,
  currentPoints,
  remainingMs,
  selectActiveTeam,
  selectCanAddStar,
  selectCanClue,
  selectClueOptions,
  selectDirector,
  selectMisses,
  selectMode,
  selectReadings,
  selectStars,
  selectTeam,
  turnSecondsFor,
} from "@/lib/games/star-cast/engine";
import { GuessBoard } from "@/features/hot-and-cold/GuessBoard";
import { Billing } from "./Billing";
import { COPY } from "./copy";
import { feedbackFromEvent } from "./feedback";

/** @param {{ state: any, dispatch: Function, pool: object | null, swapping: boolean, onSwap: () => void }} props */
export function PlayScreen({ state, dispatch, pool, swapping, onSwap }) {
  const [dialog, setDialog] = useState(null); // "clue" | "reveal" | "end" | null
  // True while a sheet has the clock stopped mid-turn: Cancel picks the turn straight back up.
  const [held, setHeld] = useState(false);
  const mode = selectMode(state);
  const copy = COPY[mode.id];
  const team = selectActiveTeam(state);
  const running = state.turn.status === TURN.RUNNING;
  const paused = state.turn.status === TURN.PAUSED;
  const showBoard = running || (held && paused);
  const solo = state.teams.length === 1;
  const now = useClock(running);
  const left = remainingMs(state, now);
  const totalMs = turnSecondsFor(state) * 1000;
  const event = state.lastEvent;
  const stars = selectStars(state);
  const canStar = selectCanAddStar(state);
  const canClue = selectCanClue(state);
  const readings = selectReadings(state);
  const misses = selectMisses(state);
  const shownClues = selectClueOptions(state).filter((c) => state.clues.includes(c.kind));
  const starCost = costFor(state, STAR_COST);
  const clueCost = costFor(state, CLUE_COST);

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
  const pickClue = (clue) => {
    setDialog(null);
    setHeld(false);
    if (held) startTurn();
    act(ACTIONS.USE_CLUE, { clue });
  };

  const timedOut = running && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  const guess = useTypedGuess({
    enabled: running,
    resetKey: `${state.round}-${state.activeTeamIndex}-${state.secret.id}`,
    onSubmit: (title) => act(ACTIONS.GUESS, { title, movie: findPoolMovie(pool, title), now: Date.now() }),
  });
  const suggestions = running && mode.suggestions ? suggestTitles(pool, guess.value) : [];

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

  const helpNote = mode.readings
    ? `Wrong guesses that are real movies get a temperature (−${costFor(state, READING_COST)} each).`
    : "Wrong guesses are free. Spelling is forgiving.";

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
          <EndGameButton onClick={() => openDialog("end")} />
        </>
      }
    >
      <FeedbackToast message={feedbackFromEvent(state, event)} />

      {solo ? null : <Scoreboard teams={state.teams} activeTeamId={team.id} />}

      {showBoard ? (
        <>
          <div className={solo ? "" : "mt-3 sm:mt-6"}>
            {solo ? (
              <SoloScore score={team.score} />
            ) : (
              <TurnIndicator team={team} hint={state.steal ? "Steal! Half time, half points" : "Guess as often as you like"} />
            )}
          </div>

          <section aria-label={`${copy.name} puzzle`} className="card mt-3 rounded-[1.5rem] p-4 sm:mt-5 sm:rounded-[2rem] sm:p-8">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex min-w-0 items-center gap-3">
                <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
                <div className="min-w-0">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-subtle sm:text-xs">Worth right now</p>
                  <p className="font-display text-3xl font-extrabold tabular-nums text-accent-3 sm:text-4xl">{currentPoints(state)}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-3 text-xs sm:text-sm"
                  onClick={() => act(ACTIONS.MORE_STAR)}
                  disabled={!running || !canStar}
                  aria-label={canStar ? `Show another star. Costs ${starCost} points` : "No more stars to show"}
                >
                  <PlusIcon size={15} /> Star <span className="text-miss">−{starCost}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-3 text-xs sm:text-sm"
                  onClick={() => openDialog("clue")}
                  disabled={!running || !canClue}
                  aria-label={`Pick a clue: ${copy.clueAria}. Costs ${clueCost} points`}
                >
                  <BulbIcon size={15} /> Clue <span className="text-miss">−{clueCost}</span>
                </button>
              </div>
            </div>

            <div className="billing-screen mt-3 rounded-[1.25rem] px-3 py-5 sm:mt-5 sm:rounded-[1.6rem] sm:px-6 sm:py-9">
              <Billing stars={stars} director={mode.showDirector ? selectDirector(state) : ""} more={canStar ? 1 : 0} />
            </div>

            <div className="mt-2 min-h-5 px-0.5 text-sm text-muted" aria-live="polite">
              {shownClues.length ? (
                <ul className="flex flex-wrap gap-1.5" aria-label="Clues">
                  {shownClues.map((c) => (
                    <li key={c.kind} className="chip px-2.5 py-1 text-xs sm:text-sm">
                      <span className="text-subtle">{c.label}</span> <span className="font-semibold">{c.value}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                helpNote
              )}
            </div>

            {misses.length ? (
              <ul aria-label="Wrong guesses" className="mt-3 flex flex-wrap gap-1.5">
                {misses.map((g, i) => (
                  <li
                    key={`${i}-${g.text}`}
                    className="chip px-2.5 py-1 text-xs text-muted line-through decoration-miss/70"
                    style={{ borderColor: selectTeam(state, g.teamId)?.color }}
                  >
                    {g.text}
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                className="flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-subtle transition hover:bg-surface-strong hover:text-miss"
                onClick={() => openDialog("reveal")}
                disabled={!running}
              >
                <EyeIcon size={14} /> Give up &amp; reveal
              </button>
            </div>
          </section>

          <GuessInput
            guess={guess}
            focusKey={event?.seq}
            id="star-guess"
            label="Movie name"
            className="mt-3"
            disabled={!running}
            placeholder="Type the movie name"
            shakeKey={event?.type === "wrong" || event?.type === "unknown" ? `miss-${event.seq}` : null}
            above={
              suggestions.length ? (
                <ul aria-label="Suggestions" className="mb-2 flex max-h-9 w-full flex-wrap gap-1.5 overflow-hidden">
                  {suggestions.map((movie) => (
                    <li key={movie.id} className="shrink-0">
                      <button
                        type="button"
                        className="chip max-w-[14rem] truncate px-3 py-1.5 text-sm font-semibold"
                        onClick={() => {
                          guess.clear();
                          act(ACTIONS.GUESS, { title: movie.title, movie: toGuessMovie(movie), now: Date.now() });
                        }}
                      >
                        {movie.title}
                        {movie.year ? <span className="ml-1 font-normal text-subtle">{movie.year}</span> : null}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null
            }
          />

          {readings.length ? (
            <section aria-labelledby="readings-heading" className="mt-4">
              <h2 id="readings-heading" className="mb-2 px-1 text-xs font-semibold uppercase tracking-[0.16em] text-subtle">
                Hot or cold · hottest first
              </h2>
              <GuessBoard guesses={readings} teams={state.teams} latestIndex={event?.type === "reading" ? state.guesses.length - 1 : -1} />
            </section>
          ) : null}

        </>
      ) : (
        <ReadyCard
          team={team}
          solo={solo}
          eyebrow={state.steal ? "Steal chance" : `Round ${state.round}`}
          paused={paused}
          pausedNote="The names are hidden while paused."
          seconds={Math.ceil(left / 1000)}
          onStart={startTurn}
        >
          {state.steal ? (
            <p className="mt-4 text-sm font-semibold text-accent-3">Same movie, every name and clue still showing · half the time, half the points</p>
          ) : (
            <>
              <p className="mt-4 text-sm text-muted">{copy.readyNote}</p>
              {state.turn.status === TURN.READY ? (
                <button
                  type="button"
                  className="mx-auto mt-3 flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-subtle transition hover:bg-surface-strong hover:text-foreground disabled:opacity-50"
                  onClick={onSwap}
                  disabled={swapping}
                >
                  <RefreshIcon size={13} /> {swapping ? "Finding another…" : "Swap for another movie"}
                </button>
              ) : null}
            </>
          )}
        </ReadyCard>
      )}

      <ConfirmDialog
        open={dialog === "reveal"}
        title="Give up this round?"
        body="The movie is revealed and nobody scores. The next round starts fresh."
        confirmLabel="Give up & reveal"
        onCancel={cancelDialog}
        onConfirm={() => confirmDialog(ACTIONS.GIVE_UP)}
      />
      <CluePicker
        open={dialog === "clue"}
        onClose={cancelDialog}
        onPick={pickClue}
        options={selectClueOptions(state)}
        shown={state.clues}
        cost={`−${clueCost}`}
        team={team}
        note={`Each clue costs ${clueCost} points. The clock is paused while you choose.`}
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

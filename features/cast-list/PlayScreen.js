"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { Countdown } from "@/components/game/Countdown";
import { ReadyCard, SoloScore } from "@/components/game/ReadyCard";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { CluePicker, ShownClues } from "@/components/game/CluePicker";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GuessInput, useTypedGuess } from "@/components/game/TypedGuess";
import { BulbIcon, EyeIcon, PauseIcon } from "@/components/ui/icons";
import { useClock } from "@/lib/games/core/useClock";
import {
  ACTIONS,
  CLUE_COST,
  NAME_WORTH,
  TURN,
  pointsAt,
  remainingMs,
  selectActiveTeam,
  selectMovie,
  selectShownNames,
  selectTeam,
  selectWordCount,
  turnSecondsFor,
  worthAfterNextName,
} from "@/lib/games/cast-list/engine";
import { ROLL_CALL_MOVIES } from "@/lib/games/cast-list/characters";
import { availableClues } from "@/lib/games/core/movieClues";
import { createTitleSearch } from "@/lib/games/core/titleSearch";
import { CallSheet } from "./CallSheet";
import { feedbackFromEvent } from "./feedback";

/** Suggestions come from the films that have a cast list, so every one could be the answer. */
const searchTitles = createTitleSearch(ROLL_CALL_MOVIES);

/** @param {{ state: any, dispatch: Function }} props */
export function PlayScreen({ state, dispatch }) {
  const [dialog, setDialog] = useState(null); // "clue" | "reveal" | "end" | null
  // True while a confirm sheet has the clock stopped mid-turn: the names stay on
  // screen behind the sheet, and Cancel picks the turn straight back up.
  const [held, setHeld] = useState(false);
  const team = selectActiveTeam(state);
  const movie = selectMovie(state);
  const names = selectShownNames(state);
  const total = movie?.characters.length ?? 0;
  const nextWorth = worthAfterNextName(state);
  const running = state.turn.status === TURN.RUNNING;
  const paused = state.turn.status === TURN.PAUSED;
  const showBoard = running || (held && paused);
  const solo = state.teams.length === 1;
  const now = useClock(running);
  const left = remainingMs(state, now);
  const totalMs = turnSecondsFor(state) * 1000;
  const event = state.lastEvent;
  const wrongShake = event?.type === "wrong";
  const wordCount = selectWordCount(state);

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
  // Picking a clue picks the turn back up and buys it in one go.
  const pickClue = (clue) => {
    setDialog(null);
    setHeld(false);
    if (held) startTurn();
    act(ACTIONS.USE_CLUE, { clue });
  };
  const cluesLeft = availableClues(movie).some((kind) => !state.clues.includes(kind));

  // Time's up: the engine double-checks the clock, so an early tick is ignored.
  const timedOut = running && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  // Typed with the device's own keyboard; on phones it opens only when the box is tapped.
  const guess = useTypedGuess({
    enabled: running,
    resetKey: `${state.round}-${state.activeTeamIndex}-${state.movieId}`,
    onSubmit: (title) => act(ACTIONS.GUESS, { title, now: Date.now() }),
  });
  const suggestions = running
    ? searchTitles(guess.value, { skip: state.guesses.map((g) => g.text) }).map(({ id, title, years }) => ({ id, label: title, detail: years }))
    : [];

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

  // Enter starts or resumes a turn (typing happens in the guess box).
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
          <span className="mr-0.5 whitespace-nowrap chip px-3 py-1.5 text-sm font-medium tabular-nums">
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

          <section aria-label="Character names" className="card mt-3 rounded-2xl p-4 sm:mt-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex min-w-0 items-center gap-3">
                <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-subtle">Worth right now</p>
                  <p className="font-display text-2xl font-semibold tabular-nums text-accent-3 sm:text-3xl">{pointsAt(state)}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-3 text-xs sm:text-sm"
                  onClick={() => openDialog("clue")}
                  disabled={!running || !cluesLeft}
                  aria-label={`Pick a clue: year, starring, director or music. Costs ${CLUE_COST} points`}
                >
                  <BulbIcon size={15} /> Clue <span className="text-miss">−{CLUE_COST}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-3 text-xs hover:border-miss/60 hover:text-miss sm:text-sm"
                  onClick={() => openDialog("reveal")}
                  disabled={!running}
                  aria-label="Give up this round and reveal the movie"
                >
                  <EyeIcon size={15} /> Give up
                </button>
              </div>
            </div>

            <CallSheet names={names} total={total} className="mt-3 sm:mt-5">
              {nextWorth !== null ? (
                <button
                  type="button"
                  className="btn btn-secondary mt-3 h-10 w-full px-3 text-sm"
                  onClick={() => act(ACTIONS.NEXT_NAME)}
                  disabled={!running}
                >
                  Next name <span className="text-subtle">· worth {nextWorth}</span>
                </button>
              ) : null}
            </CallSheet>
            <p className="mt-2 px-0.5 text-sm font-medium text-muted">
              {wordCount === 1 ? "One word" : `${wordCount} words`} in the title
            </p>
            <div className="mt-1 min-h-5 px-0.5 text-sm text-muted" aria-live="polite">
              {state.clues.length ? (
                <ShownClues movie={movie} shown={state.clues} />
              ) : (
                `Every extra name makes it easier and worth less (${NAME_WORTH.slice(0, Math.max(total, 1)).join(" → ")}). Spelling is forgiving.`
              )}
            </div>

            <GuessInput
              guess={guess}
              focusKey={event?.seq}
              id="cast-list-guess"
              label="Movie name"
              className="mt-3"
              disabled={!running}
              placeholder="Type the movie name"
              shakeKey={wrongShake ? `miss-${event.seq}` : null}
              suggestions={suggestions}
              onPick={({ label: title }) => {
                guess.clear();
                act(ACTIONS.GUESS, { title, now: Date.now() });
              }}
            />

            {state.guesses.length ? (
              <ul aria-label="Wrong guesses" className="mt-3 flex flex-wrap gap-1.5">
                {state.guesses.map((g, i) => (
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
          </section>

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
          <CallSheet names={[]} total={total} className="mx-auto mt-5 max-w-xs text-left" compact />
          {state.steal ? (
            <p className="mt-4 text-sm font-medium text-accent-3">The same names stay up · half the time, half the points</p>
          ) : (
            <p className="mt-4 text-sm text-muted">
              {total} characters from one Telugu movie, read out one at a time. Name it on the first for {NAME_WORTH[0]}.
            </p>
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
        movie={movie}
        shown={state.clues}
        cost={`−${CLUE_COST}`}
        team={team}
        note={`Each clue costs ${CLUE_COST} points. The clock is paused while you choose.`}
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

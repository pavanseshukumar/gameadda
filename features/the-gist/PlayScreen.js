"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { Countdown } from "@/components/game/Countdown";
import { ReadyCard, SoloScore } from "@/components/game/ReadyCard";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { CluePicker, ShownClues, movieClueOptions } from "@/components/game/CluePicker";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GuessInput, useTypedGuess } from "@/components/game/TypedGuess";
import { BulbIcon, EyeIcon, PauseIcon } from "@/components/ui/icons";
import { useClock } from "@/lib/games/core/useClock";
import {
  ACTIONS,
  CLUE_COST,
  END_POINTS,
  OTHER_GIST,
  START_POINTS,
  TURN,
  canGiveClue,
  pointsAt,
  remainingMs,
  selectActiveTeam,
  selectGist,
  selectMovie,
  selectOtherGist,
  selectTeam,
  selectWordCount,
  turnSecondsFor,
} from "@/lib/games/the-gist/engine";
import { GistCard } from "./GistCard";
import { feedbackFromEvent } from "./feedback";

/** The usual movie clues, plus the movie's other gist. */
function clueOptions(movie, gistKind) {
  const other = gistKind === "story" ? "A scene" : "The story";
  return [
    ...movieClueOptions(movie),
    {
      kind: OTHER_GIST,
      label: other,
      note: gistKind === "story" ? "One moment from it" : "The plot in short",
      value: movie ? "On the card" : "",
    },
  ];
}

/** @param {{ state: any, dispatch: Function }} props */
export function PlayScreen({ state, dispatch }) {
  const [dialog, setDialog] = useState(null); // "clue" | "reveal" | "end" | null
  // True while a confirm sheet has the clock stopped mid-turn: the gist stays on
  // screen behind the sheet, and Cancel picks the turn straight back up.
  const [held, setHeld] = useState(false);
  const team = selectActiveTeam(state);
  const movie = selectMovie(state);
  const gist = selectGist(state);
  const otherGist = selectOtherGist(state);
  const options = clueOptions(movie, state.gistKind);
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
  const cluesLeft = options.some(({ kind }) => canGiveClue(movie, state.clues, kind));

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

          <section aria-label="The gist" className="card mt-3 rounded-[1.5rem] p-4 sm:mt-5 sm:rounded-[2rem] sm:p-8">
            <div className="flex items-center justify-between gap-2 px-0.5">
              <div className="flex min-w-0 items-center gap-3">
                <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
                <div className="min-w-0">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-subtle sm:text-xs">Worth right now</p>
                  <p className="font-display text-3xl font-extrabold tabular-nums text-accent-3 sm:text-4xl">{pointsAt(state, left)}</p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-3 text-xs sm:text-sm"
                  onClick={() => openDialog("clue")}
                  disabled={!running || !cluesLeft}
                  aria-label={`Pick a clue: starring, year, director, music or another gist. Costs ${CLUE_COST} points`}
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

            <GistCard kind={state.gistKind} text={gist} other={otherGist} className="mt-3 sm:mt-5" />
            <p className="mt-2 px-0.5 text-sm font-semibold text-muted">
              {wordCount === 1 ? "One word" : `${wordCount} words`} in the title
            </p>
            <div className="mt-1 min-h-5 px-0.5 text-sm text-muted" aria-live="polite">
              {state.clues.length ? (
                <ShownClues movie={movie} shown={state.clues} />
              ) : (
                `Points slide from ${START_POINTS} to ${END_POINTS} as the clock runs. Spelling is forgiving.`
              )}
            </div>

            <GuessInput
              guess={guess}
              focusKey={event?.seq}
              id="gist-guess"
              label="Movie name"
              className="mt-3"
              disabled={!running}
              placeholder="Type the movie name"
              shakeKey={wrongShake ? `miss-${event.seq}` : null}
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
          pausedNote="The gist is hidden while paused."
          seconds={Math.ceil(left / 1000)}
          onStart={startTurn}
        >
          {/* A blank page with a slug line: what kind of gist is coming, without showing it. */}
          <div className="script-page mx-auto mt-5 max-w-xs rounded-xl py-3 pl-10 pr-4 text-left" aria-hidden="true">
            <p className="script-text text-xs font-bold uppercase tracking-[0.18em] text-accent-2">{state.gistKind === "story" ? "The story" : "A scene"}</p>
            <div className="mt-2 space-y-1.5">
              {[92, 100, 70].map((w) => (
                <span key={w} className="block h-2 rounded-full bg-[var(--well)]" style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
          {state.steal ? (
            <p className="mt-4 text-sm font-semibold text-accent-3">Same gist · half the time, half the points</p>
          ) : (
            <p className="mt-4 text-sm text-muted">
              {state.gistKind === "story" ? "The whole movie in a few lines." : "One scene from the movie."} It&rsquo;s worth {START_POINTS} the moment you start.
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
        options={options}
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

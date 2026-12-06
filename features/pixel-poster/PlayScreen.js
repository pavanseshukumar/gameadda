"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { Countdown } from "@/components/game/Countdown";
import { ReadyCard, SoloScore } from "@/components/game/ReadyCard";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { CluePicker, ShownClues } from "@/components/game/CluePicker";
import { EndGameButton } from "@/components/game/EndGameButton";
import { BulbIcon, EyeIcon, PauseIcon, RefreshIcon } from "@/components/ui/icons";
import { useClock } from "@/lib/games/core/useClock";
import { canAutoFocusText } from "@/lib/games/core/autoFocus";
import { availableClues } from "@/lib/games/core/movieClues";
import {
  ACTIONS,
  CLUE_COST,
  STAGE_COUNT,
  TURN,
  msToNextStage,
  pointsAt,
  remainingMs,
  selectActiveTeam,
  selectTeam,
  selectWordCount,
  scoreStageAt,
  stageAt,
  turnSecondsFor,
} from "@/lib/games/pixel-poster/engine";
import { PosterReveal } from "./PosterReveal";
import { feedbackFromEvent } from "./feedback";

/**
 * @param {{ state: any, dispatch: Function, onSkip: () => Promise<void>, skipping: boolean }} props
 */
export function PlayScreen({ state, dispatch, onSkip, skipping }) {
  const [dialog, setDialog] = useState(null); // "clue" | "reveal" | "end" | null
  // True while a confirm sheet has the clock stopped mid-turn: the poster stays on
  // screen behind the sheet, and Cancel picks the turn straight back up.
  const [held, setHeld] = useState(false);
  const [guess, setGuess] = useState("");
  const inputRef = useRef(null);
  const team = selectActiveTeam(state);
  const movie = state.movie;
  const running = state.turn.status === TURN.RUNNING;
  const paused = state.turn.status === TURN.PAUSED;
  const showBoard = running || (held && paused);
  const solo = state.teams.length === 1;
  const now = useClock(running);
  const left = remainingMs(state, now);
  const totalMs = turnSecondsFor(state) * 1000;
  const stage = running || state.turn.status === TURN.PAUSED || state.steal ? stageAt(state, now) : 0;
  const nextIn = running ? msToNextStage(state, now) : null;
  const event = state.lastEvent;
  const wrongShake = event?.type === "wrong";
  const wordCount = selectWordCount(state);

  const act = (type, extra) => dispatch({ type, ...extra });
  const startTurn = () => act(ACTIONS.START_TURN, { now: Date.now() });
  const pause = () => act(ACTIONS.PAUSE, { now: Date.now() });

  // Give up / End: stop the clock while the player decides, without swapping the poster out.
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

  // Keep the cursor in the guess box when a turn starts, and after a wrong guess
  // (the shake remounts the form).
  const eventSeq = event?.seq;
  useEffect(() => {
    // Phones: no auto-focus, so the keyboard only opens when the player taps the box.
    if (running && canAutoFocusText()) inputRef.current?.focus();
  }, [running, eventSeq]);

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

  const submitGuess = (e) => {
    e.preventDefault();
    if (!running || !guess.trim()) return;
    act(ACTIONS.GUESS, { title: guess, now: Date.now() });
    setGuess("");
  };

  return (
    <GameShell
      wide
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

      {/* Solo: the score sits in the turn row instead, so nothing is shown twice. */}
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

      <section aria-label="Poster" className="card mt-3 rounded-[1.5rem] p-3 sm:mt-5 sm:rounded-[2rem] sm:p-7">
        <div className="min-w-0">
          <div className="lg:grid lg:grid-cols-[minmax(0,26rem)_1fr] lg:items-center lg:gap-10">
            {/* Height-capped (--poster-h) so the timer and guess box stay on screen on phones. */}
            <div className="marquee-frame mx-auto w-fit max-w-full [--poster-h:38dvh] sm:[--poster-h:46dvh] lg:[--poster-h:min(70dvh,38rem)]">
              <PosterReveal src={movie.poster} stage={stage} seedKey={movie.id} />
            </div>

            <div className="mt-3 lg:mt-0">
              {/* Timer sits right above the guess box, where the team is looking. */}
              <div className="flex items-center justify-between gap-2 px-0.5">
                <div className="flex min-w-0 items-center gap-3">
                  <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
                  <div className="min-w-0">
                    <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-subtle sm:text-xs">Worth right now</p>
                    <p className="font-display text-3xl font-extrabold tabular-nums text-accent-3 sm:text-4xl">{pointsAt(state, running || paused || state.steal ? scoreStageAt(state, now) : 0)}</p>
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

              <StageMeter stage={stage} nextInMs={nextIn} color={team.color} />

              <div className="mt-2 min-h-5 text-sm text-muted" aria-live="polite">
                {state.clues.length ? (
                  <ShownClues movie={movie} shown={state.clues} />
                ) : (
                  `${wordCount === 1 ? "One word" : `${wordCount} words`} in the title`
                )}
              </div>

              <form onSubmit={submitGuess} className={`mt-3 flex gap-2 ${wrongShake ? "anim-shake" : ""}`} key={wrongShake ? `miss-${event.seq}` : "form"}>
                <label htmlFor="poster-guess" className="sr-only">
                  Movie name
                </label>
                <input
                  ref={inputRef}
                  id="poster-guess"
                  name="poster-guess"
                  autoComplete="off"
                  autoCapitalize="words"
                  spellCheck={false}
                  enterKeyHint="send"
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  disabled={!running}
                  placeholder="Type the movie name"
                  className="h-12 min-w-0 flex-1 field px-4 text-base font-medium sm:h-14 sm:text-lg"
                />
                <button type="submit" className="btn btn-primary h-12 shrink-0 px-5 text-base sm:h-14 sm:px-7" disabled={!running || !guess.trim()}>
                  Guess
                </button>
              </form>
              <p className="mt-1.5 px-1 text-xs text-subtle">Spelling is forgiving: Bahubali, Baahubali, both count.</p>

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
            </div>
          </div>
        </div>

      </section>
      </>
      ) : (
        <ReadyCard
          team={team}
          solo={solo}
          eyebrow={state.steal ? "Steal chance" : `Round ${state.round}`}
          paused={paused}
          pausedNote="The poster is hidden while paused."
          seconds={Math.ceil(left / 1000)}
          onStart={startTurn}
        >
          {/* A tiny marquee poster: what's coming, without showing it. */}
          <div className="marquee-frame mx-auto mt-5 w-24 !rounded-2xl !p-2" aria-hidden="true">
            <div className="grid aspect-[2/3] place-items-center rounded-lg bg-[#3a1e14] font-display text-4xl font-bold text-[#ffe7a3]">?</div>
          </div>
          {state.steal ? (
            <p className="mt-4 text-sm font-semibold text-accent-3">Sharpest poster · half the time, half the points</p>
          ) : (
            <>
              <p className="mt-4 text-sm text-muted">
                Starts blurred and shuffled, gets clearer every {Math.round(totalMs / 1000 / STAGE_COUNT)}s. Guess early for more points.
              </p>
              <button
                type="button"
                className="mx-auto mt-3 flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-subtle transition hover:bg-surface-strong hover:text-foreground disabled:opacity-50"
                onClick={onSkip}
                disabled={skipping}
              >
                <RefreshIcon size={13} /> {skipping ? "Finding another…" : "Swap for another movie"}
              </button>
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

/** One pip per sharpening stage, plus a countdown to the next one. */
function StageMeter({ stage, nextInMs, color }) {
  return (
    <div className="mt-3 flex items-center gap-3 px-0.5">
      <ol className="flex flex-1 gap-1" aria-label={`Reveal ${stage + 1} of ${STAGE_COUNT}`}>
        {Array.from({ length: STAGE_COUNT }, (_, i) => (
          <li
            key={i}
            className="h-2 flex-1 rounded-full transition-colors duration-300"
            style={{ background: i <= stage ? color : "var(--line-strong)" }}
          />
        ))}
      </ol>
      <span className="w-24 shrink-0 text-right text-xs tabular-nums text-subtle">
        {nextInMs == null ? "Clearest" : `Clearer in ${Math.ceil(nextInMs / 1000)}s`}
      </span>
    </div>
  );
}

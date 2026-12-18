"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { Countdown } from "@/components/game/Countdown";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EndGameButton } from "@/components/game/EndGameButton";
import { BulbIcon, EyeIcon, RefreshIcon } from "@/components/ui/icons";
import { GuessInput, useTypedGuess } from "@/components/game/TypedGuess";
import { useClock } from "@/lib/games/core/useClock";
import {
  ACTIONS,
  CLUE_COST,
  TURN,
  pointsNow,
  remainingMs,
  secondsToNextTier,
  selectActiveTeam,
  selectTeam,
  selectWordCount,
  turnSecondsFor,
} from "@/lib/games/tune-in/engine";
import { ClipPlayer } from "./ClipPlayer";
import { feedbackFromEvent } from "./feedback";

/**
 * @param {{ state: any, dispatch: Function, onSkip: () => Promise<void>, skipping: boolean }} props
 */
export function PlayScreen({ state, dispatch, onSkip, skipping }) {
  const [dialog, setDialog] = useState(null); // "giveUp" | "end" | null
  // True while a confirm sheet has the clock stopped mid-turn: Cancel picks the turn straight back up.
  const [held, setHeld] = useState(false);
  // The clip player's big button: play/pause runs the song and the clock together.
  const toggleRef = useRef(null);
  const team = selectActiveTeam(state);
  const song = state.song;
  const running = state.turn.status === TURN.RUNNING;
  const notStarted = state.turn.status === TURN.READY;
  const now = useClock(running);
  const left = remainingMs(state, now);
  const totalMs = turnSecondsFor(state) * 1000;
  const event = state.lastEvent;
  const wrongShake = event?.type === "wrong";
  const wordCount = selectWordCount(state);
  const dropIn = secondsToNextTier(state.heardSeconds);

  const act = (type, extra) => dispatch({ type, ...extra });
  const startTurn = () => act(ACTIONS.START_TURN, { now: Date.now() });
  const pause = () => act(ACTIONS.PAUSE, { now: Date.now() });
  // Give up / End: stop the clock while the player decides, without swapping the board out.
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
      // Back to the turn: the song picks up with the clock (Cancel is a tap, so audio may start).
      if (toggleRef.current) toggleRef.current(true);
      else startTurn();
    }
  };
  const confirmDialog = (type) => {
    setDialog(null);
    setHeld(false);
    act(type);
  };

  // Time's up: the engine double-checks the clock, so an early tick is ignored.
  const timedOut = running && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  // Typed with the device's own keyboard: titles with special characters can be entered.
  const guess = useTypedGuess({
    enabled: running,
    resetKey: `${state.round}-${state.activeTeamIndex}-${state.steal ? "steal" : "first"}`,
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

  // Enter plays the song and starts (or resumes) the clock, like pressing play.
  const onKeyDown = useEffectEvent((e) => {
    if (dialog || running || e.key !== "Enter") return;
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, button, [contenteditable]")) return;
    toggleRef.current?.();
  });
  useEffect(() => {
    const handler = (e) => onKeyDown(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const clue = [song.year, song.composer && `Music: ${song.composer}`].filter(Boolean).join(" · ");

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
          <EndGameButton onClick={() => openDialog("end")} />
        </>
      }
    >
      <FeedbackToast message={feedbackFromEvent(state, event)} />

      <Scoreboard teams={state.teams} activeTeamId={team.id} />

      {/* Phones: the scoreboard already rings the team that's playing, so the big
          "Now playing" row only shows from tablet size up. */}
      <div className="mt-3 hidden sm:mt-6 sm:block">
        <TurnIndicator solo={state.teams.length === 1} team={team} hint={state.steal ? "Steal! Half time, half points" : "Play, listen, and guess the movie"} />
      </div>
      {state.steal ? (
        <p className="mt-2 rounded-full bg-accent-3/10 px-3 py-1 text-center text-xs font-semibold text-accent-3 sm:hidden">
          {team.name} steal · half time, half points
        </p>
      ) : null}

      <section aria-label="Song clip" className="card mt-3 rounded-[1.5rem] p-4 sm:mt-5 sm:rounded-[2rem] sm:p-8">
        <div className="lg:grid lg:grid-cols-[minmax(0,20rem)_1fr] lg:items-center lg:gap-12">
          <div>
            <ClipPlayer
              // A steal starts the clip again from the top for the stealing team.
              key={state.steal ? "steal" : "first"}
              src={song.preview}
              running={running}
              canStart={!running && !held}
              notStarted={notStarted}
              onStart={startTurn}
              onPause={pause}
              toggleRef={toggleRef}
              heardSeconds={state.heardSeconds}
              color={team.color}
              onHeard={(seconds) => act(ACTIONS.HEARD, { seconds })}
            />
            {notStarted && !state.steal ? (
              <button
                type="button"
                className="mx-auto mt-2 flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-subtle transition hover:bg-surface-strong hover:text-foreground disabled:opacity-50"
                onClick={onSkip}
                disabled={skipping}
              >
                <RefreshIcon size={13} /> {skipping ? "Finding another…" : "Swap for another song"}
              </button>
            ) : null}
          </div>

          <div className="mt-4 border-t border-[var(--line)] pt-4 lg:mt-0 lg:border-0 lg:pt-0">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
                <div className="min-w-0">
                  <p className="whitespace-nowrap text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-subtle sm:text-xs">Worth now</p>
                  <p className="font-display text-3xl font-extrabold leading-none tabular-nums text-accent-3 sm:text-4xl">{pointsNow(state)}</p>
                  <p className="mt-0.5 whitespace-nowrap text-[0.7rem] tabular-nums text-subtle sm:text-xs">
                    {dropIn == null ? "Lowest prize" : dropIn === 0 ? "Drops next second" : `Drops in ${dropIn}s`}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:flex-row sm:items-center sm:gap-2">
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-2.5 text-xs sm:px-3 sm:text-sm"
                  onClick={() => act(ACTIONS.USE_CLUE)}
                  disabled={!running || state.clueShown}
                  aria-label={`Show clue, costs ${CLUE_COST} points`}
                >
                  <BulbIcon size={15} /> Clue <span className="text-miss">−{CLUE_COST}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-2.5 text-xs hover:border-miss/60 hover:text-miss sm:px-3 sm:text-sm"
                  onClick={() => openDialog("giveUp")}
                  disabled={!running}
                  aria-label="Give up this round and reveal the movie"
                >
                  <EyeIcon size={15} /> Give up
                </button>
              </div>
            </div>

            <p className="mt-3 min-h-5 text-sm text-muted" aria-live="polite">
              {state.clueShown ? (
                <>
                  <BulbIcon size={14} className="mr-1 inline align-[-2px] text-accent-3" />
                  {clue || "No clue for this one, sorry!"}
                </>
              ) : (
                `${wordCount === 1 ? "One word" : `${wordCount} words`} in the movie title`
              )}
            </p>

            <GuessInput
              guess={guess}
              focusKey={event?.seq}
              id="tune-guess"
              label="Movie name"
              className="mt-2"
              disabled={!running}
              placeholder={running ? "Name the movie" : notStarted ? "Press play first" : "Paused"}
              shakeKey={wrongShake ? `miss-${event.seq}` : null}
            />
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
      </section>

      <ConfirmDialog
        open={dialog === "giveUp"}
        title="Give up this round?"
        body="The movie is revealed and nobody scores. The next round starts fresh."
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

"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { Countdown } from "@/components/game/Countdown";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EndGameButton } from "@/components/game/EndGameButton";
import { BulbIcon } from "@/components/ui/icons";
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
 * @param {{ state: any, dispatch: Function }} props
 */
export function PlayScreen({ state, dispatch }) {
  const [dialog, setDialog] = useState(null); // "giveUp" | "end" | null
  // True while a confirm sheet has the clock stopped mid-turn: Cancel picks the turn straight back up.
  const [held, setHeld] = useState(false);
  // The clip player's big button: play/pause runs the song and the clock together.
  const toggleRef = useRef(null);
  const team = selectActiveTeam(state);
  const song = state.song;
  const running = state.turn.status === TURN.RUNNING;
  const notStarted = state.turn.status === TURN.READY;
  // Answers are taken while the song plays and while it's paused (the prize is frozen then).
  const canGuess = running || (state.turn.status === TURN.PAUSED && !held);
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
    enabled: canGuess,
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
          <span className="mr-0.5 whitespace-nowrap chip px-3 py-1.5 text-sm font-medium tabular-nums">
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
        <p className="mt-2 rounded-full bg-accent-3/10 px-3 py-1 text-center text-xs font-medium text-accent-3 sm:hidden">
          {team.name} steal · half time, half points
        </p>
      ) : null}

      <section aria-label="Song clip" className="card mx-auto mt-3 w-full max-w-2xl p-4 sm:mt-5 sm:p-6">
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

        {/* Nothing to answer until the song starts, so the guess box waits for it. */}
        {notStarted ? null : (
          <div className="anim-rise mt-4 border-t border-line pt-4">
            <div className="flex items-center justify-between gap-3">
              <p className="min-w-0 leading-tight">
                <span className="font-display text-2xl font-semibold tabular-nums text-accent-3">{pointsNow(state)}</span> <span className="text-sm font-medium">points</span>
                <span className="block text-sm tabular-nums text-muted">
                  {dropIn == null ? "The lowest it goes" : dropIn === 0 ? "Drops next second" : `Drops in ${dropIn}s of song`}
                </span>
              </p>
              <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
            </div>

            <GuessInput
              guess={guess}
              focusKey={event?.seq}
              id="tune-guess"
              label="Movie name"
              className="mt-3"
              disabled={!canGuess}
              placeholder="Name the movie"
              shakeKey={wrongShake ? `miss-${event.seq}` : null}
            />

            <div className="mt-2 flex items-center justify-between gap-2">
              <p className="min-w-0 pl-1 text-sm text-muted" aria-live="polite">
                {state.clueShown ? clue || "No clue for this one, sorry!" : `${wordCount === 1 ? "One word" : `${wordCount} words`}, any spelling`}
              </p>
              <div className="flex shrink-0">
                {state.clueShown ? null : (
                  <button type="button" className="btn btn-ghost h-11 px-2.5 text-sm" onClick={() => act(ACTIONS.USE_CLUE)} disabled={!running} aria-label={`Show clue, costs ${CLUE_COST} points`}>
                    <BulbIcon size={16} /> Clue −{CLUE_COST}
                  </button>
                )}
                <button type="button" className="btn btn-ghost h-11 px-2.5 text-sm" onClick={() => openDialog("giveUp")} disabled={!running} aria-label="Give up this round and reveal the movie">
                  Give up
                </button>
              </div>
            </div>
          </div>
        )}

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

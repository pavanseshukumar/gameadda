"use client";

import { useEffect, useState } from "react";
import { GameShell } from "@/components/game/GameShell";
import { Scoreboard } from "@/components/game/Scoreboard";
import { ReadyCard } from "@/components/game/ReadyCard";
import { Confetti } from "@/components/game/Confetti";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EndGameButton } from "@/components/game/EndGameButton";
import { ArrowRightIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { useClock } from "@/lib/games/core/useClock";
import { useWakeLock } from "@/lib/games/pictionary/hooks/use-wake-lock";
import { ACTIONS, PHASES, remainingMs, selectActiveTeam, selectMovie } from "@/lib/games/dumb-charades/engine";
import { wordCount } from "@/lib/games/dumb-charades/movies";
import { clockText, formatSeconds } from "@/lib/games/core/turnTime";

const buzz = (pattern) => {
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // No vibration here: fine.
  }
};

/** Every screen of a turn shares the header: round count and End. */
function Shell({ state, dispatch, children, hideScores = false }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const team = selectActiveTeam(state);
  return (
    <GameShell
      teamColor={team.color}
      right={
        <>
          <span className="chip whitespace-nowrap px-3 py-1.5 text-sm font-medium tabular-nums">
            Round {state.round}/{state.settings.rounds}
          </span>
          <EndGameButton onClick={() => setConfirmEnd(true)} />
        </>
      }
    >
      {hideScores ? null : <Scoreboard teams={state.teams} activeTeamId={team.id} />}
      {children}
      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="We’ll skip to the final standings."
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

/** Between turns: whose turn it is; the actor takes the phone. */
export function ReadyScreen({ state, dispatch }) {
  const team = selectActiveTeam(state);
  return (
    <Shell state={state} dispatch={dispatch}>
      <ReadyCard team={team} eyebrow={`Round ${state.round} · Your turn`} onStart={() => dispatch({ type: ACTIONS.PEEK, seed: Math.random() })}>
        <ol className="mx-auto mt-4 max-w-xs space-y-1.5 text-left text-sm text-muted">
          <li>
            <span className="font-medium text-foreground">1.</span> Pick your actor and hand them the phone.
          </li>
          <li>
            <span className="font-medium text-foreground">2.</span> Actor: tap Start and keep the screen to yourself.
          </li>
          <li>
            <span className="font-medium text-foreground">3.</span> Act it out. Not a single word!
          </li>
        </ol>
      </ReadyCard>
    </Shell>
  );
}

/** The film's words as bars, so the actor can show "3 words, first word short" on their fingers. */
function WordBars({ title }) {
  const words = title.split(/\s+/).filter(Boolean);
  return (
    <span className="flex flex-wrap justify-center gap-1.5" aria-hidden="true">
      {words.map((w, i) => (
        <span key={i} className="charades-bar h-2.5 rounded-full" style={{ width: `${Math.min(6, Math.max(1.2, w.length * 0.55))}rem` }} />
      ))}
    </span>
  );
}

function MovieCard({ movie, label = "Your film" }) {
  const words = wordCount(movie.title);
  return (
    <div className="charades-card anim-pop rounded-2xl px-5 py-7 text-center">
      {label ? <p className="text-xs font-medium opacity-80">{label}</p> : null}
      <p className="mt-3 font-title text-hero text-balance">{movie.title}</p>
      <p className="mt-3 text-sm font-medium opacity-85">
        {[movie.year, movie.lead].filter(Boolean).join(" · ")}
      </p>
      <div className="mt-5 flex flex-col items-center gap-2">
        <WordBars title={movie.title} />
        <p className="text-sm font-semibold">
          {words} {words === 1 ? "word" : "words"}
        </p>
      </div>
    </div>
  );
}

/** Only the actor looks: the film, then Start. */
export function PeekScreen({ state, dispatch }) {
  const movie = selectMovie(state);
  return (
    <Shell state={state} dispatch={dispatch} hideScores>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-5 py-4">
        <p className="text-center text-sm font-medium text-muted">🤫 Actor only. Keep the screen hidden.</p>
        <MovieCard movie={movie} />
        <button type="button" autoFocus className="btn btn-primary h-12 w-full text-base" onClick={() => dispatch({ type: ACTIONS.START, now: Date.now() })}>
          Start acting · {formatSeconds(state.settings.turnSeconds)} <ArrowRightIcon size={20} />
        </button>
        <p className="text-center text-xs text-subtle">The film hides once the clock starts. Hold the eye button to peek again.</p>
      </div>
    </Shell>
  );
}

/** The clock runs; the screen can face the team. */
export function ActingScreen({ state, dispatch }) {
  const team = selectActiveTeam(state);
  const movie = selectMovie(state);
  const now = useClock(true);
  const left = remainingMs(state, now);
  const seconds = Math.ceil(left / 1000);
  const total = state.settings.turnSeconds;
  const urgent = seconds <= 10;
  const [peeking, setPeeking] = useState(false);
  useWakeLock(true);

  const timedOut = left <= 0;
  useEffect(() => {
    if (timedOut) {
      buzz([80, 60, 240]);
      dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
    }
  }, [timedOut, dispatch]);

  // A gentle tick for the last ten seconds.
  useEffect(() => {
    if (urgent && seconds > 0) buzz(25);
  }, [urgent, seconds]);

  const got = () => {
    buzz(60);
    dispatch({ type: ACTIONS.GOT, now: Date.now() });
  };

  return (
    <Shell state={state} dispatch={dispatch} hideScores>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-[clamp(0.75rem,2.5dvh,1.5rem)] py-3 text-center">
        <p className="text-sm font-medium" style={{ color: teamText(team.color) }}>
          {team.name} · Act it out!
        </p>

        <div className={`charades-clock relative grid size-[min(14rem,36dvh)] place-items-center rounded-full ${urgent ? "is-urgent" : ""}`} role="timer" aria-label={`${seconds} seconds left`}>
          <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="45" className="charades-clock-track" />
            <circle cx="50" cy="50" r="45" pathLength="100" className="charades-clock-fill" style={{ strokeDashoffset: 100 - (left / (total * 1000)) * 100 }} />
          </svg>
          <span className="font-display text-[min(4.5rem,12dvh)] tabular-nums leading-none">{clockText(seconds, total)}</span>
        </div>

        <p className="text-base font-semibold">🤐 No talking!</p>

        {peeking ? (
          <p className="charades-peek rounded-2xl px-4 py-2 font-display text-xl" aria-live="polite">
            {movie.title}
          </p>
        ) : (
          <button
            type="button"
            className="btn btn-ghost h-11 px-4 text-sm"
            onPointerDown={() => setPeeking(true)}
            onPointerUp={() => setPeeking(false)}
            onPointerLeave={() => setPeeking(false)}
            onPointerCancel={() => setPeeking(false)}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={(e) => (e.key === " " || e.key === "Enter") && setPeeking(true)}
            onKeyUp={() => setPeeking(false)}
          >
            👁 Hold to peek (actor)
          </button>
        )}

        <button type="button" className="btn btn-primary h-[min(5rem,12dvh)] min-h-12 w-full text-xl" onClick={got}>
          ✓ Guessed it!
        </button>
      </div>
    </Shell>
  );
}

/** How the turn went, the film revealed, and on to the next team. */
export function ResultScreen({ state, dispatch }) {
  const team = selectActiveTeam(state);
  const movie = selectMovie(state);
  const got = state.last?.got;
  const secs = got ? Math.max(1, Math.round(state.last.ms / 1000)) : null;
  const lastTurn = state.turnInRound + 1 >= state.teams.length && state.round >= state.settings.rounds;
  const next = state.teams[(state.activeTeamIndex + 1) % state.teams.length];

  return (
    <Shell state={state} dispatch={dispatch}>
      {got ? <Confetti /> : null}
      <section className="mx-auto mt-6 w-full max-w-md text-center">
        <p className="text-sm font-medium" style={{ color: teamText(team.color) }}>
          {team.name}
        </p>
        <h1 className="mt-1 font-display text-title font-semibold">{got ? `Guessed in ${secs}s! +1` : "Time’s up!"}</h1>
        <div className="mt-5">
          <MovieCard movie={movie} label={got ? "The film" : "It was"} />
        </div>
      </section>
      <div className="dock mt-6">
        <button type="button" autoFocus className="btn btn-primary mx-auto min-h-12 w-full max-w-md flex-col gap-0 px-4 py-2 text-base leading-tight" onClick={() => dispatch({ type: ACTIONS.NEXT })}>
          <span className="flex items-center gap-2">
            {lastTurn ? "Final results" : "Next turn"} <ArrowRightIcon size={20} />
          </span>
          {lastTurn ? null : <span className="text-sm font-medium opacity-80">{next.name} is up</span>}
        </button>
      </div>
    </Shell>
  );
}

export const TURN_SCREENS = {
  [PHASES.READY]: ReadyScreen,
  [PHASES.PEEK]: PeekScreen,
  [PHASES.ACTING]: ActingScreen,
  [PHASES.RESULT]: ResultScreen,
};

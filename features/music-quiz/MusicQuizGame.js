"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { useClock } from "@/lib/games/core/useClock";
import { teamText } from "@/lib/games/core/teams";
import {
  ACTIONS,
  END_POINTS,
  PHASES,
  START_POINTS,
  TURN_SECONDS_OPTIONS,
  TURN_TIME_LIMITS,
  remainingMs,
  selectActiveTeam,
  selectNextTeam,
  worthAt,
} from "@/lib/games/music-quiz/engine";
import { drawQuestion } from "@/lib/games/music-quiz/pool";
import { TeamSetup } from "@/components/game/TeamSetup";
import { GameShell } from "@/components/game/GameShell";
import { TurnsLeft } from "@/components/game/RoundActions";
import { useTurnsLeft } from "@/lib/games/game-night/useNight";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { Countdown } from "@/components/game/Countdown";
import { FinalResults } from "@/components/game/FinalResults";
import { Confetti } from "@/components/game/Confetti";
import { EndGameButton } from "@/components/game/EndGameButton";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, FlagIcon, MusicIcon } from "@/components/ui/icons";
import { ClipPlayer } from "@/features/tune-in/ClipPlayer";
import { TimePicker } from "@/components/ui/TimePicker";

/**
 * A four-option song quiz (Music Director, Name the Singer), driven by `kind` and `copy`.
 *
 * @param {{
 *   kind: "composer" | "singer",
 *   store: any,
 *   copy: {
 *     eyebrow: string, title: React.ReactNode, intro: string, rules: { title: string, body: string }[],
 *     question: string,        "Who’s the music director?"
 *     answerLabel: string,     "Music director"
 *     noun: string,            "music director" / "singer"
 *     offline: string,         error when no question could be built
 *   },
 * }} props
 */
export function MusicQuizGame({ kind, store, copy }) {
  const [state, dispatch] = useGameStore(store);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }

  /** Build a question (network), then dispatch `type` with it. */
  const withQuestion = async (type, extra = {}) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const drawn = await drawQuestion(kind, { usedSongIds: state.usedSongIds, avoidId: state.question?.songId ?? null });
      if (drawn) dispatch({ type, ...extra, question: drawn.question });
      else setError(copy.offline);
    } finally {
      setBusy(false);
    }
  };

  if (state.phase === PHASES.SETUP) {
    return <Setup state={state} copy={copy} busy={busy} error={error} onStart={(teams, settings) => withQuestion(ACTIONS.START_GAME, { teams, settings })} />;
  }
  if (state.phase === PHASES.FINISHED) {
    return <FinalResults teams={state.teams} rounds={state.round} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
  }
  return (
    <Play
      state={state}
      dispatch={dispatch}
      copy={copy}
      busy={busy}
      error={error}
      onNext={() => withQuestion(ACTIONS.NEXT)}
    />
  );
}

/* ------------------------------------------------------------------ */

function Setup({ state, copy, busy, error, onStart }) {
  const [turnSeconds, setTurnSeconds] = useState(state.settings.turnSeconds);
  return (
    <TeamSetup
      eyebrow={copy.eyebrow}
      title={copy.title}
      intro={copy.intro}
      rules={copy.rules}
      initialTeams={state.teams}
      startDisabled={busy}
      startLabel={busy ? "Finding a song…" : undefined}
      onStart={(drafts) => onStart(drafts, { turnSeconds })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Time per song
            </h2>
            <p className="text-sm text-muted">The clock starts when you press play.</p>
          </div>
          <TimePicker
            labelledBy="timer-heading"
            value={turnSeconds}
            onChange={setTurnSeconds}
            options={TURN_SECONDS_OPTIONS}
            limits={TURN_TIME_LIMITS}
            className="w-full sm:w-auto sm:min-w-80"
          />
        </div>
        {error ? (
          <p role="alert" className="rounded-2xl border border-miss/40 bg-miss/10 px-4 py-3 text-sm">
            {error}
          </p>
        ) : null}
      </section>
    </TeamSetup>
  );
}

/* ------------------------------------------------------------------ */

function Play({ state, dispatch, copy, busy, error, onNext }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [heard, setHeard] = useState(0);
  const startRef = useRef(null);
  const team = selectActiveTeam(state);
  const next = selectNextTeam(state);
  const q = state.question;
  const solo = state.teams.length === 1;
  const playing = state.phase === PHASES.PLAYING;
  const answered = state.phase === PHASES.ANSWERED;
  const now = useClock(playing);
  const left = remainingMs(state, now);
  const worth = worthAt(state, left);
  const result = state.result;

  // A new question: the clip counter starts again.
  const [lastQ, setLastQ] = useState(q.songId);
  if (lastQ !== q.songId) {
    setLastQ(q.songId);
    setHeard(0);
  }

  // Game night: a set number of turns, then the results.
  const turnsToGo = useTurnsLeft((state.round - 1) * state.teams.length + state.turnInRound + 1, state.teams.length);
  const last = turnsToGo === 0;
  const moveOn = () => (last ? dispatch({ type: ACTIONS.END_GAME }) : onNext());

  const start = () => dispatch({ type: ACTIONS.START, now: Date.now() });
  const choose = (choice) => dispatch({ type: ACTIONS.CHOOSE, choice, now: Date.now() });

  const timedOut = playing && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  // Laptop: Enter plays (and starts the clock) or moves on; 1–4 pick an option.
  const onKeyDown = useEffectEvent((e) => {
    if (confirmEnd || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable], button")) return;
    if (state.phase === PHASES.READY && e.key === "Enter") startRef.current?.();
    else if (playing && /^[1-4]$/.test(e.key) && q.options[Number(e.key) - 1]) choose(q.options[Number(e.key) - 1]);
    else if (answered && e.key === "Enter" && !busy) moveOn();
  });
  useEffect(() => {
    const handler = (e) => onKeyDown(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const optionState = (option) => {
    if (!answered) return "idle";
    if (option === q.answer) return "right";
    if (option === result.choice) return "wrong";
    return "dim";
  };

  return (
    <GameShell
      teamColor={team.color}
      right={
        <>
          <span className="mr-0.5 whitespace-nowrap chip px-3 py-1.5 text-sm font-medium tabular-nums">
            <span className="hidden min-[360px]:inline">Round </span>
            {state.round}
          </span>
          <EndGameButton onClick={() => setConfirmEnd(true)} />
        </>
      }
    >
      {answered && result.correct ? <Confetti /> : null}
      <Scoreboard teams={state.teams} activeTeamId={answered ? null : team.id} roundPoints={answered && result.points ? { [team.id]: result.points } : {}} />

      <div className="mt-3 flex items-center justify-between gap-3 sm:mt-5">
        <TurnIndicator solo={solo} team={team} />
        <div className="flex shrink-0 items-center gap-3">
          {!answered ? (
            <p className="text-right leading-none">
              <span className="block text-xs font-medium text-subtle">Worth</span>
              <span className="font-display text-xl font-semibold tabular-nums text-accent-3">{playing ? worth : START_POINTS}</span>
            </p>
          ) : null}
          {playing ? <Countdown remainingMs={left} totalMs={state.settings.turnSeconds * 1000} color={team.color} /> : null}
        </div>
      </div>

      <section aria-label="The song" className="card mt-3 p-4 sm:mt-5 sm:p-6">
        {/* Just listen: the song is only named once the team has answered. */}
        {answered ? (
          <div className="anim-pop flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[var(--night)] text-[var(--hue)]" aria-hidden="true">
              <MusicIcon size={22} />
            </span>
            <p className="min-w-0">
              <span className="block font-display text-lg font-semibold leading-tight">{q.songTitle}</span>
              <span className="block text-sm text-muted">
                {q.movie}
                {q.year ? ` · ${q.year}` : ""}
              </span>
            </p>
          </div>
        ) : q.preview ? (
          <ClipPlayer
            key={q.songId}
            src={q.preview}
            running={playing}
            canStart={state.phase === PHASES.READY}
            onStart={start}
            startRef={startRef}
            heardSeconds={heard}
            color={team.color}
            onHeard={(s) => setHeard((h) => Math.max(h, s))}
          />
        ) : null}
      </section>

      <h2 className="mt-5 px-1 font-display text-lg font-semibold">{copy.question}</h2>
      {/* The four options. */}
      <ul className="mt-2 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2" aria-label="Options">
        {q.options.map((option, i) => (
          <li key={option}>
            <button
              type="button"
              className="quiz-option"
              data-state={optionState(option)}
              disabled={!playing}
              onClick={() => choose(option)}
            >
              <span className="quiz-key" aria-hidden="true">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 text-left">{option}</span>
              {answered && option === q.answer ? <span aria-hidden="true">✓</span> : answered && option === result.choice ? <span aria-hidden="true">✗</span> : null}
            </button>
          </li>
        ))}
      </ul>

      {answered ? (
        <section className="card anim-rise mt-4 rounded-2xl p-4 text-center sm:p-6" aria-live="polite">
          <p className="font-display text-xl font-semibold" style={{ color: result.correct ? teamText(team.color) : "var(--miss)" }}>
            {result.correct ? `Right! +${result.points}` : result.timedOut ? "Time’s up!" : "Not quite"}
          </p>
          <p className="mt-1 text-sm text-muted">
            {copy.answerLabel}: <span className="font-medium text-foreground">{q.answer}</span>
          </p>
          {q.credit ? <p className="mt-0.5 text-xs text-subtle">{q.credit}</p> : null}
          {error ? (
            <p role="alert" className="mt-3 rounded-2xl border border-miss/40 bg-miss/10 px-4 py-2 text-sm">
              {error}
            </p>
          ) : null}
          <div className="mt-4">
            <TurnsLeft left={turnsToGo} />
          </div>
          <div className="flex flex-col gap-3 sm:flex-row-reverse">
            <button type="button" autoFocus className="btn btn-primary h-12 text-base sm:flex-1" onClick={moveOn} disabled={busy}>
              <span className="min-w-0 truncate">{busy ? "Finding a song…" : last ? "See results" : next ? `Next: ${next.name}` : solo ? "Next song" : `Start round ${state.round + 1}`}</span>
              {busy ? null : <ArrowRightIcon size={20} />}
            </button>
            {last ? null : (
              <button type="button" className="btn btn-secondary h-12 px-6 text-base" onClick={() => setConfirmEnd(true)}>
                <FlagIcon size={18} /> Finish game
              </button>
            )}
          </div>
        </section>
      ) : null}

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

export const RULES = (copy) => [
  { title: "Just listen", body: "Press play and listen: no song name, no movie. The clock starts with the song." },
  { title: "Pick one", body: `Four ${copy.noun}s, one guess. Right is worth ${START_POINTS} at the start, sliding to ${END_POINTS} by the end.` },
  { title: "Take turns", body: "Every team gets one song per round, in the same order. Wrong or out of time scores 0." },
];

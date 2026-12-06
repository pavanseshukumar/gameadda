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
import { GuessKeyboard, useTypedGuess } from "@/components/game/TypedGuess";
import { BulbIcon, EyeIcon, PauseIcon, RefreshIcon, UsersIcon } from "@/components/ui/icons";
import { useClock } from "@/lib/games/core/useClock";
import { suggestPeople } from "@/lib/games/missing-link/pool";
import {
  ACTIONS,
  CHOICES_COST,
  CLUE_COST,
  TURN,
  costFor,
  currentPoints,
  remainingMs,
  selectActiveTeam,
  selectCanClue,
  selectClueOptions,
  selectTeam,
  turnSecondsFor,
} from "@/lib/games/missing-link/engine";
import { FilmTrio } from "./FilmTrio";
import { feedbackFromEvent } from "./feedback";

/** @param {{ state: any, dispatch: Function, pool: object | null, swapping: boolean, onSwap: () => void }} props */
export function PlayScreen({ state, dispatch, pool, swapping, onSwap }) {
  const [dialog, setDialog] = useState(null); // "clue" | "reveal" | "end" | null
  const [held, setHeld] = useState(false);
  // With the four names showing, they replace the keyboard unless the team asks to type.
  const [typing, setTyping] = useState(false);
  const team = selectActiveTeam(state);
  const puzzle = state.puzzle;
  const running = state.turn.status === TURN.RUNNING;
  const paused = state.turn.status === TURN.PAUSED;
  const showBoard = running || (held && paused);
  const solo = state.teams.length === 1;
  const now = useClock(running);
  const left = remainingMs(state, now);
  const totalMs = turnSecondsFor(state) * 1000;
  const event = state.lastEvent;
  const canClue = selectCanClue(state);
  const shownClues = selectClueOptions(state).filter((c) => state.clues.includes(c.kind));
  const clueCost = costFor(state, CLUE_COST);
  const choicesCost = costFor(state, CHOICES_COST);
  const wrongPicks = new Set(state.guesses.map((g) => g.text));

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
    blocked: !!dialog,
    resetKey: `${state.round}-${state.activeTeamIndex}-${puzzle.id}`,
    onSubmit: (text) => act(ACTIONS.GUESS, { text, now: Date.now() }),
  });
  const suggestions = running ? suggestPeople(pool, guess.value) : [];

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
          <button type="button" className="btn btn-ghost h-10 px-2 text-sm sm:px-3" onClick={() => openDialog("reveal")} disabled={!running} aria-label="Give up this round">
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
          {/* Phones: the scoreboard already rings the team that's playing, so the big
              "Now playing" row only shows from tablet size up. */}
          <div className={solo ? "" : "mt-3 hidden sm:mt-6 sm:block"}>
            {solo ? <SoloScore score={team.score} /> : <TurnIndicator team={team} hint={state.steal ? "Steal! Half time, half points" : "Guess as often as you like"} />}
          </div>
          {!solo && state.steal ? (
            <p className="mt-2 rounded-full bg-accent-3/10 px-3 py-1 text-center text-xs font-semibold text-accent-3 sm:hidden">
              {team.name} steal · half time, half points
            </p>
          ) : null}

          <section aria-label="Missing Link puzzle" className="card mt-2.5 rounded-[1.4rem] p-3 sm:mt-5 sm:rounded-[2rem] sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <Countdown remainingMs={left} totalMs={totalMs} color={team.color} paused={!running} />
                <div className="min-w-0">
                  <p className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-subtle sm:text-xs">Worth</p>
                  <p className="font-display text-3xl font-extrabold leading-none tabular-nums text-accent-3 sm:text-4xl">{currentPoints(state)}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-2.5 text-xs sm:px-3 sm:text-sm"
                  onClick={() => openDialog("clue")}
                  disabled={!running || !canClue}
                  aria-label={`Pick a clue: link type, a fourth movie or initials. Costs ${clueCost} points`}
                >
                  <BulbIcon size={15} /> Clue <span className="text-miss">−{clueCost}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-secondary h-9 px-2.5 text-xs sm:px-3 sm:text-sm"
                  onClick={() => act(ACTIONS.SHOW_CHOICES)}
                  disabled={!running || state.choicesShown}
                  aria-label={`Show four names to pick from. Costs ${choicesCost} points`}
                >
                  <UsersIcon size={15} /> 4 <span className="text-miss">−{choicesCost}</span>
                </button>
              </div>
            </div>

            <div className="link-board mt-2.5 rounded-[1.1rem] p-2 sm:mt-5 sm:rounded-[1.6rem] sm:p-5">
              <p className="mb-1.5 text-center text-xs font-semibold text-[#3b2a15] sm:mb-3 sm:text-sm">
                <span aria-hidden="true">🔗 </span>Who links all three?
              </p>
              <FilmTrio films={puzzle.films} size="md" />
            </div>

            {shownClues.length ? (
              <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Clues" aria-live="polite">
                {shownClues.map((c) => (
                  <li key={c.kind} className="chip px-2.5 py-1 text-xs sm:text-sm">
                    <span className="text-subtle">{c.label}</span> <span className="font-semibold">{c.value}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 px-0.5 text-xs text-muted sm:text-sm">An actor, the director or the music director. Surnames work too.</p>
            )}

            {state.guesses.length ? (
              <ul aria-label="Wrong guesses" className="mt-2 flex flex-wrap gap-1.5">
                {state.guesses.map((g, i) => (
                  <li key={`${i}-${g.text}`} className="chip px-2 py-0.5 text-xs text-muted line-through decoration-miss/70" style={{ borderColor: selectTeam(state, g.teamId)?.color }}>
                    {g.text}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          {state.choicesShown && !typing ? (
            // Four names showing: they take the keyboard's place, so nothing hides behind it.
            <section aria-label="Pick one" className="dock">
              <p className="mx-auto mb-2 max-w-2xl text-center text-xs font-semibold uppercase tracking-[0.14em] text-subtle">One of these is the link</p>
              <ul className="mx-auto grid max-w-2xl grid-cols-2 gap-2">
                {puzzle.choices.map((name) => (
                  <li key={name}>
                    <button
                      type="button"
                      className="btn btn-secondary min-h-14 w-full px-3 py-2 text-[0.95rem] font-semibold leading-tight"
                      disabled={!running || wrongPicks.has(name)}
                      onClick={() => act(ACTIONS.GUESS, { text: name, now: Date.now() })}
                    >
                      <span className={wrongPicks.has(name) ? "line-through decoration-miss/70" : ""}>{name}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="mx-auto mt-2 flex min-h-10 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-subtle hover:bg-surface-strong hover:text-foreground"
                onClick={() => setTyping(true)}
              >
                <KeyboardIcon /> Type a name instead
              </button>
            </section>
          ) : (
            <GuessKeyboard
              guess={guess}
              disabled={!running}
              placeholder="Type the name"
              shakeKey={event?.type === "wrong" ? `miss-${event.seq}` : null}
              above={
                state.choicesShown ? (
                  <button
                    type="button"
                    className="mx-auto mb-2 flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-subtle hover:bg-surface-strong hover:text-foreground"
                    onClick={() => setTyping(false)}
                  >
                    <UsersIcon size={14} /> Back to the four names
                  </button>
                ) : suggestions.length ? (
                  <ul aria-label="Suggestions" className="mx-auto mb-2.5 flex max-h-9 w-full max-w-2xl flex-wrap gap-1.5 overflow-hidden">
                    {suggestions.map((person) => (
                      <li key={person.id} className="shrink-0">
                        <button
                          type="button"
                          className="chip max-w-[14rem] truncate px-3 py-1.5 text-sm font-semibold"
                          onClick={() => {
                            guess.clear();
                            act(ACTIONS.GUESS, { text: person.name, now: Date.now() });
                          }}
                        >
                          {person.name}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null
              }
            />
          )}
        </>
      ) : (
        <ReadyCard
          team={team}
          solo={solo}
          eyebrow={state.steal ? "Steal chance" : `Round ${state.round}`}
          paused={paused}
          pausedNote="The movies are hidden while paused."
          seconds={Math.ceil(left / 1000)}
          onStart={startTurn}
        >
          {state.steal ? (
            <p className="mt-4 text-sm font-semibold text-accent-3">Same three movies, every clue still showing · half the time, half the points</p>
          ) : (
            <>
              <p className="mt-4 text-sm text-muted">Three movies, one person in common. Name them for 100.</p>
              {state.turn.status === TURN.READY ? (
                <button
                  type="button"
                  className="mx-auto mt-3 flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-subtle transition hover:bg-surface-strong hover:text-foreground disabled:opacity-50"
                  onClick={onSwap}
                  disabled={swapping}
                >
                  <RefreshIcon size={13} /> {swapping ? "Finding another…" : "Swap for other movies"}
                </button>
              ) : null}
            </>
          )}
        </ReadyCard>
      )}

      <ConfirmDialog
        open={dialog === "reveal"}
        title="Give up this round?"
        body="The link is revealed and nobody scores. The next round starts fresh."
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

function KeyboardIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" />
    </svg>
  );
}

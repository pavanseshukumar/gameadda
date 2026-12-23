"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { TurnTimer } from "@/components/game/TurnTimer";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GameShell } from "@/components/game/GameShell";
import { ConfirmDialog, Dialog } from "@/components/ui/Dialog";
import { CluePicker } from "@/components/game/CluePicker";
import { EndGameButton } from "@/components/game/EndGameButton";

import { Eye, Flag, Lightbulb, X } from "lucide-react";
import { GuessInput } from "@/components/game/TypedGuess";
import { isSolo, teamText } from "@/lib/games/core/teams";
import {
  ACTIONS,
  canRevealClue,
  canRevealLetter,
  currentIndex,
  pointsFor,
  titleLetters,
  selectActiveTeam,
  selectDoneCount,
  selectList,
  selectTeamAfterReveal,
} from "@/lib/games/fill-the-film/engine";
import { CLUE_LABEL, MovieRow } from "./MovieRow";
import { TitleInput, blankCount, composeGuess } from "./TitleInput";
import { RevealDialog } from "./RevealDialog";
import { feedbackFromEvent } from "./feedback";

export function PlayScreen({ state, dispatch }) {
  const [dialog, setDialog] = useState(null); // "clue" | "give-up" | "list" | "end" | null
  // What the team has typed into the current movie's blanks, left to right.
  const [typed, setTyped] = useState([]);
  // Asking for a letter: the blanks become buttons to pick from.
  const [picking, setPicking] = useState(false);
  const [needsAll, setNeedsAll] = useState(0); // bumps to shake the tiles when Guess is pressed too early
  const team = selectActiveTeam(state);
  const list = selectList(state, team.id);
  const solo = isSolo(state.teams);
  const reveal = state.reveal;
  const seconds = state.settings.turnSeconds;
  // While a reveal is up, the team is still on the movie it asked about.
  const index = reveal ? reveal.movieIndex : currentIndex(list);
  const entry = list[index] ?? null;
  const done = selectDoneCount(state, team.id);
  const live = !reveal;
  const eventSeq = state.lastEvent?.seq ?? 0;

  const act = (type, extra) => dispatch({ type, ...extra });
  const statusOf = (item, i) => (item.solved ? "solved" : item.gaveUp ? "gave-up" : i === currentIndex(list) ? "current" : "upcoming");

  // A new movie, a new turn or anything that changes the tiles clears what was typed.
  const tryKey = `${team.id}-${entry?.id}-${eventSeq}`;
  const [lastTry, setLastTry] = useState(tryKey);
  if (lastTry !== tryKey) {
    setLastTry(tryKey);
    setTyped([]);
    setPicking(false);
  }

  const blanks = entry ? blankCount(entry) : 0;
  const full = typed.length === blanks && blanks > 0;
  const canType = live && !dialog && !picking && entry;
  const type = (letter) => canType && setTyped((t) => (t.length < blanks ? [...t, letter.toUpperCase()] : t));
  const backspace = () => canType && setTyped((t) => t.slice(0, -1));
  const submit = () => {
    if (!canType) return;
    if (!full) {
      setNeedsAll((n) => n + 1);
      return;
    }
    act(ACTIONS.GUESS, { guess: composeGuess(entry, typed) });
  };
  // The device's own keyboard types into the blanks: letters only, one per blank.
  const inputRef = useRef(null);
  const guess = {
    value: typed.join(""),
    setValue: (text) => canType && setTyped([...text.toUpperCase().replace(/[^A-Z]/g, "")].slice(0, blanks)),
    submit,
  };

  const pickLetter = (letterIndex) => {
    setPicking(false);
    act(ACTIONS.REVEAL_LETTER, { letterIndex });
  };

  // Laptop: type straight into the tiles; Backspace, Enter to guess, Esc to stop picking.
  const onKeyDown = useEffectEvent((e) => {
    if (dialog || reveal || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]")) return;
    if (e.key === "Escape" && picking) setPicking(false);
    else if (/^[a-z]$/i.test(e.key)) type(e.key);
    else if (e.key === "Backspace") backspace();
    else if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement && !e.target.classList.contains("key"))) {
      e.preventDefault();
      submit();
    }
  });
  useEffect(() => {
    const handler = (e) => onKeyDown(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <GameShell
      wide
      teamColor={team.color}
      right={
        <>
          <span className="mr-0.5 whitespace-nowrap chip px-3 py-1.5 text-sm font-semibold tabular-nums">
            {done}/{list.length}
            <span className="hidden min-[380px]:inline"> done</span>
          </span>
          <EndGameButton onClick={() => setDialog("end")} />
        </>
      }
    >
      <FeedbackToast message={reveal ? null : feedbackFromEvent(state, state.lastEvent)} />

      <Scoreboard teams={state.teams} activeTeamId={team.id} />

      {/* Who's playing, and the clock. */}
      <div className="mt-2 flex items-center justify-between gap-3 sm:mt-5">
        <TurnIndicator solo={solo} team={team} hint="Type the title into its blanks. Right, and you keep going." />
        {seconds && live ? (
          // Starts with the turn and restarts on every event (new turn, right answer). Held while a confirm box is open.
          <TurnTimer
            key={eventSeq}
            seconds={seconds}
            paused={dialog !== null}
            onExpire={() => {
              setDialog(null);
              act(ACTIONS.TIME_UP, { eventSeq });
            }}
          />
        ) : null}
      </div>

      <div className="mt-3 flex flex-1 flex-col sm:mt-5 lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_minmax(24rem,28rem)] lg:items-start lg:gap-8">
        {/* Laptop: the whole list, always visible. */}
        <section aria-label={`${team.name}’s movies`} className="card hidden rounded-[2rem] p-3 lg:block">
          <MovieList list={list} statusOf={statusOf} reveal={reveal} teamId={team.id} />
        </section>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Phones: a slim progress strip instead of the list; tap it for the full list. */}
          <ProgressStrip list={list} statusOf={statusOf} onOpen={() => setDialog("list")} />

          {entry ? (
            <section aria-label={`Movie ${index + 1} of ${list.length}`} className="card mt-3 rounded-[1.75rem] px-3 pb-3 pt-3.5 lg:mt-0 lg:p-5">
              <div className="flex items-start justify-between gap-3 px-1">
                <p className="font-display text-lg font-bold leading-tight sm:text-xl">
                  Movie {index + 1} <span className="text-sm font-medium text-subtle sm:text-base">of {list.length}</span>
                </p>
                <p className="shrink-0 text-right leading-none">
                  <span className="block text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-subtle">Worth</span>
                  <span key={pointsFor(entry)} className="anim-pop inline-block font-display text-2xl font-bold tabular-nums text-accent-3">
                    {pointsFor(entry)}
                  </span>
                </p>
              </div>

              <div className="mt-3" onClick={() => !picking && inputRef.current?.focus()}>
                <TitleInput entry={entry} typed={typed} picking={picking} onPick={pickLetter} shake={needsAll > 0} key={`shake-${needsAll}`} />
              </div>

              {entry.clues.length ? (
                <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                  {entry.clues.map((clue) => (
                    <span key={clue} className="chip px-2.5 py-0.5 text-xs">
                      <span className="text-subtle">{CLUE_LABEL[clue]}</span> <span className="font-semibold">{entry[clue]}</span>
                    </span>
                  ))}
                </div>
              ) : null}

              {picking ? null : (
                <GuessInput
                  guess={guess}
                  inputRef={inputRef}
                  focusKey={tryKey}
                  id="film-guess"
                  label="Missing letters"
                  className="mt-3"
                  disabled={!live || !!dialog}
                  placeholder={`Type the ${blanks} missing letter${blanks === 1 ? "" : "s"}`}
                />
              )}

              <p className="mt-2.5 min-h-4 text-center text-xs text-subtle" aria-live="polite">
                {picking
                  ? "Tap the blank you want to see"
                  : needsAll > 0 && !full
                    ? `Fill all ${blanks} blanks, then Guess`
                    : entry.wrongGuesses?.length
                      ? `Tried: ${entry.wrongGuesses.join(", ")}`
                      : index > 0
                        ? `Starts with ${titleLetters(entry)[0]}, the last letter of movie ${index}`
                      : solo
                        ? "Fill the blanks, then Guess"
                        : "Wrong guess, letter, clue or give up: the turn passes"}
              </p>

              {/* Help, as small pills: each one passes the turn. */}
              <div className="mt-3 grid grid-cols-3 gap-2">
                <HelpPill
                  icon={picking ? <X size={15} /> : <Eye size={15} />}
                  label={picking ? "Cancel" : "Letter"}
                  pressed={picking}
                  disabled={!live || (!picking && !canRevealLetter(entry))}
                  onClick={() => setPicking((p) => !p)}
                />
                <HelpPill
                  icon={<Lightbulb size={15} />}
                  label="Clue"
                  disabled={!live || picking || !canRevealClue(entry)}
                  onClick={() => setDialog("clue")}
                />
                <HelpPill icon={<Flag size={14} />} label="Give up" disabled={!live || picking} onClick={() => setDialog("give-up")} />
              </div>
            </section>
          ) : null}

        </div>
      </div>

      {/* Phones: the full list, in a sheet. */}
      <Dialog open={dialog === "list"} onClose={() => setDialog(null)} labelledBy="film-list-title" accent={team.color}>
        <div className="flex items-center justify-between gap-3">
          <h2 id="film-list-title" className="font-display text-xl font-bold tracking-tight">
            {solo ? "Your list" : `${team.name}’s list`}
          </h2>
          <span className="chip px-2.5 py-1 text-xs font-semibold tabular-nums">
            {done}/{list.length} done
          </span>
        </div>
        <div className="mt-4 max-h-[60dvh] overflow-y-auto">
          <MovieList list={list} statusOf={statusOf} reveal={reveal} teamId={team.id} />
        </div>
        <button type="button" className="btn btn-secondary mt-4 h-12 w-full" onClick={() => setDialog(null)}>
          Back to the game
        </button>
      </Dialog>

      <CluePicker
        open={dialog === "clue" && live && !!entry}
        onClose={() => setDialog(null)}
        onPick={(clue) => {
          setDialog(null);
          act(ACTIONS.REVEAL_CLUE, { clue });
        }}
        movie={entry}
        shown={entry?.clues ?? []}
        team={team}
        note={solo ? "Year, starring, director or music: your pick." : "Year, starring, director or music. A clue passes the turn."}
      />

      <RevealDialog
        reveal={reveal}
        entry={entry}
        team={team}
        nextTeam={selectTeamAfterReveal(state)}
        solo={solo}
        onContinue={() => act(ACTIONS.CONTINUE)}
      />
      <ConfirmDialog
        open={dialog === "give-up"}
        title={`Give up on movie ${index + 1}?`}
        body={`We’ll show the answer and open the next movie. No points for this one${solo ? "" : ", and the turn passes"}.`}
        confirmLabel="Give up"
        tone="danger"
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setDialog(null);
          act(ACTIONS.GIVE_UP);
        }}
      />
      <ConfirmDialog
        open={dialog === "end"}
        title="End the game?"
        body="We’ll skip to the final standings. Unsolved movies score nothing."
        confirmLabel="End game"
        tone="danger"
        onCancel={() => setDialog(null)}
        onConfirm={() => {
          setDialog(null);
          dispatch({ type: ACTIONS.END_GAME });
        }}
      />
    </GameShell>
  );
}

/** A small help action: icon and label, one of three in a row. */
function HelpPill({ icon, label, disabled = false, pressed, onClick }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-pressed={pressed} className="btn btn-secondary h-10 gap-1.5 px-2 text-sm">
      {icon}
      <span className="truncate">{label}</span>
    </button>
  );
}

/** The team's list as a slim bar of numbered segments (phones). Tap it to open the full list. */
function ProgressStrip({ list, statusOf, onOpen }) {
  return (
    <button type="button" onClick={onOpen} className="flex w-full items-center gap-2 rounded-2xl px-1 py-1 text-left lg:hidden" aria-label="Show the full list">
      <ol className="flex min-w-0 flex-1 gap-1" aria-hidden="true">
        {list.map((item, i) => (
          <li key={item.id} className="film-seg" data-status={statusOf(item, i)}>
            {statusOf(item, i) === "solved" ? "✓" : statusOf(item, i) === "gave-up" ? "–" : i + 1}
          </li>
        ))}
      </ol>
      <span className="shrink-0 text-xs font-semibold text-subtle underline underline-offset-2">List</span>
    </button>
  );
}

function MovieList({ list, statusOf, reveal, teamId }) {
  return (
    <ol key={teamId} className="anim-rise flex flex-col gap-1">
      {list.map((item, i) => (
        <MovieRow
          key={item.id}
          entry={item}
          number={i + 1}
          status={statusOf(item, i)}
          freshLetter={reveal?.kind === "letter" && reveal.movieIndex === i ? reveal.letterIndex : null}
          freshClue={reveal?.kind === "clue" && reveal.movieIndex === i ? reveal.clue : null}
        />
      ))}
    </ol>
  );
}

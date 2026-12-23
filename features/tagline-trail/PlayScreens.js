"use client";

import { useEffect, useState } from "react";
import { GameShell } from "@/components/game/GameShell";
import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { EndGameButton } from "@/components/game/EndGameButton";
import { GuessInput, useTypedGuess } from "@/components/game/TypedGuess";
import { ArrowRightIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { useClock } from "@/lib/games/core/useClock";
import {
  ACTIONS,
  LAST_STEP,
  MODES,
  PHASES,
  QUICK_SECONDS,
  STEP_POINTS,
  optionTitle,
  remainingMs,
  selectActiveTeam,
  selectCard,
  totalCards,
} from "@/lib/games/tagline-trail/engine";

const cap = (text) => text.charAt(0).toUpperCase() + text.slice(1);
/** "Team Lion’s", "Biryani Bandits’". */
const possessive = (name) => (/s$/i.test(name) ? `${name}’` : `${name}’s`);
/** Smaller type for long one-word titles ("Ala Vaikunthapurramuloo") so they fit the card. */
const titleSize = (title) => {
  const longest = Math.max(...title.split(/\s+/).map((w) => w.length));
  return longest > 14 ? "clamp(1.5rem,7vw,2.4rem)" : longest > 10 ? "clamp(1.8rem,8vw,2.7rem)" : "clamp(2rem,9vw,3rem)";
};

/** Header (card count, End) and the scoreboard, shared by both screens. */
function Shell({ state, dispatch, children }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const team = selectActiveTeam(state);
  const solo = state.teams.length === 1;
  return (
    <GameShell
      teamColor={team.color}
      right={
        <>
          <span className="chip whitespace-nowrap px-3 py-1.5 text-sm font-semibold tabular-nums">
            Card {state.played}/{totalCards(state)}
          </span>
          <EndGameButton onClick={() => setConfirmEnd(true)} />
        </>
      }
    >
      {solo ? (
        <p className="mx-auto mt-1 text-center text-sm font-semibold text-muted">
          Score <span className="font-display text-lg text-foreground tabular-nums">{team.score}</span>
        </p>
      ) : (
        <Scoreboard teams={state.teams} activeTeamId={team.id} />
      )}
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

/** The tagline, set like the line across the top of a film poster. */
function Poster({ tagline }) {
  return (
    <figure className="tagline-poster anim-pop rounded-[1.75rem] px-5 py-8 text-center sm:px-8 sm:py-10">
      <figcaption className="text-[0.7rem] font-semibold uppercase tracking-[0.3em] opacity-75">On the poster</figcaption>
      <blockquote className="mt-3 font-display text-[clamp(1.6rem,7.5vw,2.6rem)] leading-[1.1] text-balance">“{tagline}”</blockquote>
    </figure>
  );
}

/** The clues the trail has handed out so far. */
function Clues({ card, step }) {
  const rows = [];
  if (step >= 1) rows.push({ label: "Year · genre", value: [card.year, ...card.genres.slice(0, 2).map(cap)].join(" · ") });
  if (step >= 2) rows.push({ label: "Starring", value: card.lead ?? "Not listed" });
  if (!rows.length) return null;
  return (
    <dl className="mt-3 grid gap-2">
      {rows.map((r) => (
        <div key={r.label} className="tagline-clue anim-rise flex items-baseline justify-between gap-3 rounded-2xl px-4 py-2.5">
          <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{r.label}</dt>
          <dd className="text-right font-display text-lg leading-tight">{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** The four films to choose from. */
function Options({ state, onPick, reveal = false }) {
  const { options, id: answer } = state.card;
  const picked = state.last?.pickedId;
  return (
    <div className="mt-4 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2" role="group" aria-label="Four films">
      {options.map((id) => {
        const tone = reveal ? (id === answer ? "right" : id === picked ? "wrong" : "dim") : undefined;
        return (
          <button key={id} type="button" data-id={id} data-tone={tone} disabled={reveal} onClick={onPick} className="tagline-option btn h-auto min-h-14 min-w-0 whitespace-normal px-3 py-3 text-base leading-tight [overflow-wrap:anywhere]">
            {optionTitle(id)}
          </button>
        );
      })}
    </div>
  );
}

export function PlayScreen({ state, dispatch }) {
  const team = selectActiveTeam(state);
  const card = selectCard(state);
  const { step } = state.card;
  const quick = state.settings.mode === MODES.QUICK;
  const solo = state.teams.length === 1;
  const now = useClock(quick);
  const left = remainingMs(state, now);

  const timedOut = quick && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  const guess = useTypedGuess({
    enabled: !quick && step < LAST_STEP,
    resetKey: `${state.played}`,
    onSubmit: (text) => dispatch({ type: ACTIONS.GUESS, guess: text }),
  });
  const onPick = (e) => dispatch({ type: ACTIONS.PICK, id: e.currentTarget.dataset.id, now: Date.now() });

  return (
    <Shell state={state} dispatch={dispatch}>
      <section className="mx-auto mt-3 w-full max-w-xl pb-6">
        <div className="mb-3 flex items-center justify-between gap-3 px-1">
          <p className="truncate text-sm font-semibold uppercase tracking-[0.16em]" style={{ color: teamText(team.color) }}>
            {solo ? "Your card" : `${possessive(team.name)} card`}
          </p>
          <span className="chip shrink-0 px-3 py-1 text-sm font-bold tabular-nums">
            {quick ? `${Math.ceil(left / 1000)}s` : `Worth ${STEP_POINTS[step]}`}
          </span>
        </div>
        {quick ? (
          <div className="mb-3 h-2 overflow-hidden rounded-full bg-[var(--well)]" aria-hidden="true">
            <div className="tagline-timer h-full rounded-full" style={{ width: `${(left / (QUICK_SECONDS * 1000)) * 100}%` }} />
          </div>
        ) : null}

        <Poster tagline={card.tagline} />
        {quick ? null : <Clues card={card} step={step} />}

        {step < LAST_STEP ? (
          <>
            <GuessInput guess={guess} focusKey={`${state.played}-${step}`} id="tagline-guess" label="Film name" className="mt-4" placeholder="Type the film’s name" shakeKey={state.card.wrong.length ? `wrong-${state.card.wrong.length}` : null} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
              {state.card.wrong.length ? (
                <p className="min-w-0 truncate text-sm text-subtle">
                  Not: <span className="line-through">{state.card.wrong.join(", ")}</span>
                </p>
              ) : (
                <p className="text-sm text-subtle">Wrong guess? The next clue shows.</p>
              )}
              <button type="button" className="btn btn-secondary h-11 px-4 text-sm" onClick={() => dispatch({ type: ACTIONS.NEXT_CLUE })}>
                Next clue · worth {STEP_POINTS[step + 1]}
              </button>
            </div>
          </>
        ) : (
          <>
            {quick ? null : <p className="mt-4 px-1 text-center text-sm font-semibold text-muted">Last clue: which one is it?</p>}
            <Options state={state} onPick={onPick} />
          </>
        )}
      </section>
    </Shell>
  );
}

export function RevealScreen({ state, dispatch }) {
  const team = selectActiveTeam(state);
  const card = selectCard(state);
  const { correct, points } = state.last;
  const solo = state.teams.length === 1;
  const lastCard = state.played >= totalCards(state);
  const next = state.teams[(state.activeTeamIndex + 1) % state.teams.length];
  const showOptions = state.card.step === LAST_STEP;

  return (
    <Shell state={state} dispatch={dispatch}>
      {correct ? <Confetti /> : null}
      <section className="mx-auto mt-4 w-full max-w-xl text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.16em]" style={{ color: teamText(team.color) }}>
          {solo ? "You" : team.name}
        </p>
        <h1 className="mt-1 font-display text-4xl leading-tight">{correct ? `Got it! +${points}` : state.last.pickedId ? "Not that one" : "Time’s up!"}</h1>
        <div className="tagline-reveal anim-pop mt-5 rounded-[1.75rem] px-5 py-6">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.3em] opacity-75">The film</p>
          <p className="mt-2 font-display leading-[1.05] text-balance [overflow-wrap:anywhere]" style={{ fontSize: titleSize(card.title) }}>
            {card.title}
          </p>
          <p className="mt-2 text-sm font-semibold opacity-85">{[card.year, card.lead].filter(Boolean).join(" · ")}</p>
          <p className="mt-4 text-base italic opacity-90">“{card.tagline}”</p>
        </div>
        {showOptions ? <Options state={state} reveal /> : null}
      </section>
      <div className="dock mx-auto mt-6 w-full max-w-xl">
        <button
          type="button"
          autoFocus
          className="btn btn-primary h-16 w-full flex-col gap-0 text-lg"
          onClick={() => dispatch({ type: ACTIONS.NEXT, random: Math.random(), now: Date.now() })}
        >
          <span className="flex items-center gap-2">
            {lastCard ? "Final results" : "Next card"} <ArrowRightIcon size={20} />
          </span>
          {lastCard || solo ? null : <span className="text-sm font-semibold opacity-80">{next.name} is up</span>}
        </button>
      </div>
    </Shell>
  );
}

export const PLAY_SCREENS = { [PHASES.PLAY]: PlayScreen, [PHASES.REVEAL]: RevealScreen };

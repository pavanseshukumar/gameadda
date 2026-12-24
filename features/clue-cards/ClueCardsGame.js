"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { useClock } from "@/lib/games/core/useClock";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, CLUE_POINTS, PHASES, TURN_SECONDS_OPTIONS, pointsFor } from "@/lib/games/clue-cards/engine";
import { TeamSetup } from "@/components/game/TeamSetup";
import { GameShell } from "@/components/game/GameShell";
import { TurnsLeft } from "@/components/game/RoundActions";
import { useTurnsLeft } from "@/lib/games/game-night/useNight";
import { Scoreboard } from "@/components/game/Scoreboard";
import { TurnIndicator } from "@/components/game/TurnIndicator";
import { ReadyCard } from "@/components/game/ReadyCard";
import { Countdown } from "@/components/game/Countdown";
import { FeedbackToast } from "@/components/game/FeedbackToast";
import { GuessInput, useTypedGuess } from "@/components/game/TypedGuess";
import { FinalResults } from "@/components/game/FinalResults";
import { Confetti } from "@/components/game/Confetti";
import { EndGameButton } from "@/components/game/EndGameButton";
import { ConfirmDialog } from "@/components/ui/Dialog";
import { ArrowRightIcon, EyeIcon, FlagIcon } from "@/components/ui/icons";
import { Segmented } from "@/components/ui/Controls";
import { TimePicker } from "@/components/ui/TimePicker";

/**
 * A "three clues, say it out loud" game (Song Story, Meme Dialogue): one shared
 * screen set, with the deck and the words coming from `game` and `copy`.
 *
 * @param {{
 *   game: ReturnType<typeof import("@/lib/games/clue-cards/engine").createClueGame> & {
 *     store: any,
 *     suggest?: ReturnType<typeof import("@/lib/games/core/titleSearch").createTitleSearch>,
 *                             a typed movie game: films to list under the box while typing
 *   },
 *   copy: {
 *     eyebrow: string, title: React.ReactNode, intro: string,
 *     thing: string,          what's being guessed: "song", "dialogue"
 *     answerLabel: string,    "The song was", "The dialogue"
 *     cardIcon: string,       emoji on the card
 *     sayIt: string,          prompt while the clues are up
 *     guessLabel?: string,    the answer box, when the game is typed (`game.typed`)
 *     guessPlaceholder?: string,
 *     leadClue?: boolean,     show the first clue big, in quotes (Lost in Translation's translated title)
 *     deckTitle?: string,     heading and hint for the deck choice, when the game has `decks`
 *     deckHint?: string,
 *     credit?: string,        where the cards come from, under the settings (a data licence's attribution)
 *     step?: string,          what one clue is called on the card: "Clue" (default), "Shot"
 *     nextStep?: string,      the button for the next one: "Next clue" (default), "Zoom out"
 *     readyHint?: string,     replaces "3 clues, one at a time…" on the ready card
 *     rules: { title: string, body: string }[],
 *   },
 *   Media?: React.ComponentType<{ card: any, step: number, revealed: boolean }>,
 *                             a picture above the clues (Scene Stealer's still), drawn
 *                             for `step` clues showing; `revealed` once the answer is out
 *   ReadyNote?: React.ComponentType<{ card: any, onSwap: () => void }>,
 *                             under the ready card, before the turn starts (preloads the
 *                             picture, and offers a swap when it won't load)
 * }} props
 */
export function ClueCardsGame({ game, copy, Media, ReadyNote }) {
  const [state, dispatch] = useGameStore(game.store);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }
  if (state.phase === PHASES.SETUP) {
    return <Setup state={state} copy={copy} count={game.cardCount} decks={game.decks} onStart={(teams, settings) => dispatch({ type: ACTIONS.START_GAME, teams, settings, seed: Math.random() })} />;
  }
  if (state.phase === PHASES.FINISHED) {
    return <FinalResults teams={state.teams} rounds={state.round} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
  }
  return <Play state={state} dispatch={dispatch} game={game} copy={copy} Media={Media} ReadyNote={ReadyNote} />;
}

/* ------------------------------------------------------------------ */

function Setup({ state, copy, count, decks, onStart }) {
  const [deck, setDeck] = useState(state.settings.deck);
  const [turnSeconds, setTurnSeconds] = useState(state.settings.turnSeconds);
  return (
    <TeamSetup
      eyebrow={`${copy.eyebrow} · ${decks.find((d) => d.value === deck)?.ids.length ?? count} cards`}
      title={copy.title}
      intro={copy.intro}
      rules={copy.rules}
      initialTeams={state.teams}
      onStart={(drafts) => onStart(drafts, { turnSeconds, deck })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        {decks.length ? (
          <div className="flex flex-wrap items-center justify-between gap-3 px-1">
            <div>
              <h2 id="deck-heading" className="font-display text-lg font-semibold tracking-tight">
                {copy.deckTitle}
              </h2>
              <p className="text-sm text-muted">{copy.deckHint}</p>
            </div>
            <Segmented labelledBy="deck-heading" value={deck} onChange={setDeck} options={decks} className="w-full sm:w-auto sm:min-w-80" />
          </div>
        ) : null}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Time per card
            </h2>
            <p className="text-sm text-muted">Out of time counts as a miss.</p>
          </div>
          <TimePicker
            labelledBy="timer-heading"
            value={turnSeconds}
            onChange={setTurnSeconds}
            options={TURN_SECONDS_OPTIONS}
            className="w-full sm:w-auto sm:min-w-80"
          />
        </div>
      </section>
      {copy.credit ? <p className="px-1 text-center text-xs text-subtle">{copy.credit}</p> : null}
    </TeamSetup>
  );
}

/* ------------------------------------------------------------------ */

function Play({ state, dispatch, game, copy, Media, ReadyNote }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const team = game.selectActiveTeam(state);
  const card = game.selectCard(state);
  const solo = state.teams.length === 1;
  const playing = state.phase === PHASES.PLAYING;
  const timed = playing && state.endsAt != null;
  const now = useClock(timed);
  const left = timed ? Math.max(0, state.endsAt - now) : 0;
  const worth = pointsFor(state.cluesShown);
  const act = (type, extra) => dispatch({ type, ...extra });
  const turnsToGo = useTurnsLeft(turnsPlayed(state), state.teams.length);
  // The last clue can come with names to tap: that shows the answer and marks it in one go.
  const choices = playing && state.cluesShown >= CLUE_POINTS.length ? card.choices : null;
  const choose = (name) => {
    act(ACTIONS.SHOW_ANSWER);
    act(ACTIONS.JUDGE, { got: name === card.answer });
  };

  // Typed games: the answer box, until the last clue's names (if it has any) replace it.
  const typing = game.typed && playing && !choices;
  const guess = useTypedGuess({
    enabled: typing,
    resetKey: `${state.round}-${state.activeTeamIndex}-${state.cardId}`,
    onSubmit: (text) => act(ACTIONS.GUESS, { text, now: Date.now() }),
  });
  const suggestions = game.suggest && typing ? game.suggest(guess.value, { skip: state.guesses }).map(({ id, title, years }) => ({ id, label: title, detail: years })) : null;
  const allShown = state.cluesShown >= CLUE_POINTS.length;
  const event = state.lastEvent;

  const timedOut = timed && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  // Laptop keys: Enter starts / shows the answer (not in typed games) / moves on; C for another clue; 1–4 picks a name; Y / N to judge.
  const onKeyDown = useEffectEvent((e) => {
    if (confirmEnd || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable], button")) return;
    const k = e.key.toLowerCase();
    if (state.phase === PHASES.READY && k === "enter") act(ACTIONS.START_TURN, { now: Date.now() });
    else if (playing && k === "c") act(ACTIONS.MORE_CLUE);
    else if (choices) {
      if (choices[Number(k) - 1]) choose(choices[Number(k) - 1]);
    } else if (playing && !game.typed && k === "enter") act(ACTIONS.SHOW_ANSWER);
    else if (state.phase === PHASES.JUDGING && (k === "y" || k === "n")) act(ACTIONS.JUDGE, { got: k === "y" });
    else if (state.phase === PHASES.RESULT && k === "enter") act(turnsToGo === 0 ? ACTIONS.END_GAME : ACTIONS.NEXT_TURN, { seed: Math.random() });
  });
  useEffect(() => {
    const handler = (e) => onKeyDown(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const roundPoints = state.phase === PHASES.RESULT && state.result?.points ? { [state.result.teamId]: state.result.points } : {};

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
      {game.typed ? <FeedbackToast message={guessFeedback(event)} /> : null}

      <Scoreboard teams={state.teams} activeTeamId={state.phase === PHASES.RESULT ? null : team.id} roundPoints={roundPoints} />

      {state.phase === PHASES.READY ? (
        <ReadyCard team={team} solo={solo} eyebrow={`Round ${state.round}`} seconds={state.settings.turnSeconds} onStart={() => act(ACTIONS.START_TURN, { now: Date.now() })}>
          <p className="mt-4 text-sm text-muted">
            {copy.readyHint ?? `3 clues, one at a time. Name the ${copy.thing} on the first clue for ${CLUE_POINTS[0]}, then ${CLUE_POINTS.slice(1).join(", then ")}.`}
          </p>
          {ReadyNote ? <ReadyNote key={card.id} card={card} onSwap={() => act(ACTIONS.SKIP_CARD, { seed: Math.random() })} /> : null}
        </ReadyCard>
      ) : state.phase === PHASES.RESULT ? (
        <Result state={state} dispatch={dispatch} game={game} copy={copy} card={card} Media={Media} />
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-3 sm:mt-5">
            <TurnIndicator solo={solo} team={team} hint={choices ? "Tap the right name" : playing ? copy.sayIt : "Did you say it?"} />
            {timed ? <Countdown remainingMs={left} totalMs={state.settings.turnSeconds * 1000} color={team.color} /> : null}
          </div>

          <section aria-label="Clue card" className="clue-card card mt-3 rounded-2xl p-4 sm:mt-5 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <p className="flex items-center gap-2 font-display text-base font-semibold">
                <span aria-hidden="true" className="text-xl">
                  {copy.cardIcon}
                </span>
                {copy.step ?? "Clue"} {state.cluesShown} of {CLUE_POINTS.length}
              </p>
              <p className="text-right leading-none">
                <span className="block text-xs font-medium text-subtle">Worth</span>
                <span key={worth} className="anim-pop inline-block font-display text-2xl font-semibold tabular-nums text-accent-3">
                  {worth}
                </span>
              </p>
            </div>

            {Media ? <Media card={card} step={state.cluesShown} revealed={state.phase === PHASES.JUDGING} /> : null}

            <ol className="mt-4 flex flex-col gap-2.5" aria-live="polite">
              {card.clues.map((clue, i) =>
                // The names themselves are the last clue, just below.
                choices && i === card.clues.length - 1 ? null : i < state.cluesShown && clue.stats ? (
                  <li key={i} className="clue-line clue-stats anim-rise">
                    <p className="font-display font-semibold">{clue.title}</p>
                    <dl className="mt-2 grid grid-cols-3 gap-x-3 gap-y-2">
                      {clue.stats.map(([value, label]) => (
                        <div key={label} className="flex min-w-0 flex-col-reverse">
                          <dt className="text-xs">{label}</dt>
                          <dd className="text-lg font-semibold leading-tight tabular-nums">{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </li>
                ) : i < state.cluesShown ? (
                  <li key={i} className="clue-line anim-rise" data-fresh={i === state.cluesShown - 1 && i > 0}>
                    <span className="clue-num">{i + 1}</span>
                    <span className={i === 0 && copy.leadClue ? "font-display text-lg font-semibold leading-snug sm:text-xl" : undefined}>
                      {i === 0 && copy.leadClue ? `“${clue}”` : clue}
                    </span>
                  </li>
                ) : (
                  <li key={i} className="clue-line clue-locked">
                    <span className="clue-num">{i + 1}</span>
                    <span>Hidden · worth {CLUE_POINTS[i]} after this one</span>
                  </li>
                ),
              )}
            </ol>

            {state.phase === PHASES.JUDGING ? (
              <div className="clue-answer anim-pop mt-5 rounded-2xl p-4 text-center">
                <p className="text-xs font-medium text-subtle">{copy.answerLabel}</p>
                <p className="mt-1 font-display text-xl font-semibold leading-tight sm:text-2xl">{card.answer}</p>
                <p className="mt-1 text-sm text-muted">
                  {card.movie}
                  {card.year ? ` · ${card.year}` : ""}
                </p>
              </div>
            ) : null}
          </section>

          {choices ? (
            <ul className="mt-3 grid grid-cols-2 gap-2.5" aria-label="Pick a name">
              {choices.map((name, i) => (
                <li key={name}>
                  <button type="button" className="quiz-option h-full" data-state="idle" onClick={() => choose(name)}>
                    <span className="quiz-key max-[419px]:hidden!" aria-hidden="true">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 text-left">{name}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : typing ? (
            <div className="mt-4">
              <GuessInput
                guess={guess}
                focusKey={`${event?.seq}-${state.cluesShown}`}
                id="clue-card-guess"
                label={copy.guessLabel}
                placeholder={copy.guessPlaceholder}
                shakeKey={event?.type === "wrong" ? `miss-${event.seq}` : null}
                suggestions={suggestions}
                onPick={({ label: text }) => {
                  guess.clear();
                  act(ACTIONS.GUESS, { text, now: Date.now() });
                }}
                className="max-w-none!"
              />
              {state.guesses.length ? (
                <ul aria-label="Wrong guesses" className="mt-3 flex flex-wrap gap-1.5">
                  {state.guesses.map((text, i) => (
                    <li key={`${i}-${text}`} className="chip max-w-full truncate px-2.5 py-1 text-xs text-muted line-through decoration-miss/70">
                      {text}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-3 grid grid-cols-2 gap-3">
                <button type="button" className="btn btn-secondary h-12 text-base" onClick={() => act(ACTIONS.MORE_CLUE)} disabled={allShown}>
                  {allShown ? "No more clues" : `${copy.nextStep ?? "Next clue"} · ${CLUE_POINTS[state.cluesShown]}`}
                </button>
                <button type="button" className="btn btn-secondary h-12 text-base" onClick={() => act(ACTIONS.GIVE_UP)}>
                  <EyeIcon size={18} /> Give up
                </button>
              </div>
            </div>
          ) : playing ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                className="btn btn-secondary h-12 text-base"
                onClick={() => act(ACTIONS.MORE_CLUE)}
                disabled={allShown}
              >
                {allShown ? "No more clues" : `${copy.nextStep ?? "Next clue"} · ${CLUE_POINTS[state.cluesShown]}`}
              </button>
              <button type="button" className="btn btn-primary h-12 text-base" onClick={() => act(ACTIONS.SHOW_ANSWER)}>
                <EyeIcon size={18} /> Show answer
              </button>
              <p className="col-span-2 text-center text-xs text-subtle">Say your answer out loud first, then show it.</p>
            </div>
          ) : (
            <div className="mt-4">
              <p className="mb-2 text-center text-sm font-medium">{solo ? "Did you get it?" : `Did ${team.name} get it?`}</p>
              <div className="grid grid-cols-2 gap-3">
                <button type="button" className="btn clue-judge clue-got h-12 text-base" onClick={() => act(ACTIONS.JUDGE, { got: true })}>
                  ✓ Got it · +{worth}
                </button>
                <button type="button" className="btn clue-judge clue-missed h-12 text-base" onClick={() => act(ACTIONS.JUDGE, { got: false })}>
                  ✗ Missed
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="We’ll skip to the final standings. This card won’t count."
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

/* ------------------------------------------------------------------ */

/** The toast after a typed guess that didn't settle the card. */
function guessFeedback(event) {
  if (event?.type === "wrong") return { id: event.seq, tone: "miss", title: `Not “${event.guess}”`, detail: "Keep guessing!" };
  if (event?.type === "unclear") return { id: event.seq, tone: "info", title: `Which “${event.guess}”?`, detail: "Type the full name" };
  return null;
}

/** Teams' turns done, counting the one on screen. */
const turnsPlayed = (state) => (state.round - 1) * state.teams.length + state.turnInRound + 1;

function Result({ state, dispatch, game, copy, card, Media }) {
  const turnsToGo = useTurnsLeft(turnsPlayed(state), state.teams.length);
  const last = turnsToGo === 0;
  const result = state.result;
  const team = game.selectTeam(state, result.teamId);
  const next = game.selectNextTeam(state);
  const solo = state.teams.length === 1;
  const got = result.outcome === "got";
  const headline = got ? (solo ? "Got it!" : `${team.name} got it!`) : result.outcome === "timeout" ? "Time’s up!" : solo ? "Missed it" : `${team.name} missed it`;
  // This round so far, in play order.
  const order = state.teams.map((_, i) => state.teams[(state.activeTeamIndex - state.turnInRound + i + state.teams.length) % state.teams.length]);

  return (
    <>
      {got ? <Confetti /> : null}
      <section className="relative pt-5 text-center sm:pt-8">
        <h1 className="anim-rise font-display text-title font-semibold" style={{ color: got ? teamText(team.color) : "var(--miss)" }}>
          {headline}
        </h1>
        <p className="anim-rise mt-2 text-muted">
          {got ? `On clue ${result.cluesShown} of ${CLUE_POINTS.length}: +${result.points}` : "No points this time."}
        </p>
      </section>

      <section className="clue-card card anim-rise relative mt-5 rounded-2xl p-5 text-center" style={{ animationDelay: "100ms" }}>
        {Media ? (
          <div className="mb-4">
            <Media card={card} step={CLUE_POINTS.length} revealed />
          </div>
        ) : null}
        <p className="text-xs font-medium text-subtle">{copy.answerLabel}</p>
        <p className="mt-1 font-display text-xl font-semibold leading-tight sm:text-2xl">{card.answer}</p>
        <p className="mt-1 text-sm text-muted">
          {card.movie}
          {card.year ? ` · ${card.year}` : ""}
        </p>
      </section>

      {solo ? null : (
        <section className="relative mt-6" aria-labelledby="round-heading">
          <h2 id="round-heading" className="mb-2 px-1 font-display text-lg font-semibold tracking-tight">
            Round {state.round}
          </h2>
          <ul className="grid gap-2">
            {order.map((t) => {
              const r = state.roundResults[t.id];
              return (
                <li key={t.id} className="card flex items-center justify-between gap-3 rounded-2xl px-4 py-3">
                  <span className="min-w-0 truncate font-medium" style={{ color: teamText(t.color) }}>
                    {t.name}
                  </span>
                  <span className="shrink-0 text-sm tabular-nums">
                    {r ? (
                      r.points ? (
                        <span className="font-display text-base font-semibold">+{r.points}</span>
                      ) : (
                        <span className="text-miss">{r.outcome === "timeout" ? "Time’s up" : "Missed"}</span>
                      )
                    ) : (
                      <span className="text-subtle">{t.id === next?.id ? "Up next" : "Waiting"}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="relative mt-6">
        <TurnsLeft left={turnsToGo} />
      </div>
      <div className="relative flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" autoFocus className="btn btn-primary h-12 text-base sm:flex-1" onClick={() => dispatch({ type: last ? ACTIONS.END_GAME : ACTIONS.NEXT_TURN, seed: Math.random() })}>
          <span className="min-w-0 truncate">{last ? "See results" : next ? `Next: ${next.name}` : solo ? "Next card" : `Start round ${state.round + 1}`}</span> <ArrowRightIcon size={20} />
        </button>
        {last ? null : (
          <button type="button" className="btn btn-secondary h-12 px-8 text-base" onClick={() => dispatch({ type: ACTIONS.END_GAME })}>
            <FlagIcon size={18} /> Finish game
          </button>
        )}
      </div>
    </>
  );
}

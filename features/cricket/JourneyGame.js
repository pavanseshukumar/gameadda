"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { useClock } from "@/lib/games/core/useClock";
import { teamInk, teamText } from "@/lib/games/core/teams";
import { CREDIT, getPlayer, plural } from "@/lib/games/cricket/players";
import {
  ACTIONS,
  DECKS,
  HINTS,
  HINT_COST,
  MIN_POINTS,
  PHASES,
  START_POINTS,
  STOP_COST,
  TURN_SECONDS_OPTIONS,
  hintCost,
  selectActiveTeam,
  selectCard,
  selectNextTeam,
  stopCost,
  worthNow,
} from "@/lib/games/cricket/journey";
import { journeyStore } from "@/lib/games/cricket/journeyStore";
import { TeamSetup } from "@/components/game/TeamSetup";
import { GameShell } from "@/components/game/GameShell";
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
import { Segmented } from "@/components/ui/Controls";
import { TimePicker } from "@/components/ui/TimePicker";
import { ArrowRightIcon, EyeIcon, FlagIcon } from "@/components/ui/icons";

/** Jersey Journey: name the player from his IPL teams, one at a time (lib/games/cricket/journey.js). */

const RULES = [
  { title: "Start with one team", body: "You see the first IPL team a player turned out for. Type who you think he is; a surname is enough if only one player has it." },
  { title: "Wrong? Next team", body: `Every wrong guess shows the next team on his journey. Once they’re all out, it gives you a hint instead.` },
  { title: "Fewer teams, more points", body: `Worth ${START_POINTS} on the first team. Each extra team takes off ${STOP_COST} and each hint ${HINT_COST}, down to ${MIN_POINTS}.` },
];

/** A short name and a colour for each franchise. Not their logos: those are theirs. */
const JERSEYS = {
  "Chennai Super Kings": ["CSK", "#f7c600"],
  "Deccan Chargers": ["DEC", "#5b6b86"],
  "Delhi Capitals": ["DC", "#2a62c9"],
  "Gujarat Lions": ["GL", "#e0592a"],
  "Gujarat Titans": ["GT", "#1c2c4c"],
  "Kochi Tuskers Kerala": ["KTK", "#8a4a12"],
  "Kolkata Knight Riders": ["KKR", "#4b2a86"],
  "Lucknow Super Giants": ["LSG", "#0a7ea4"],
  "Mumbai Indians": ["MI", "#0b4ea2"],
  "Pune Warriors": ["PWI", "#12808c"],
  "Punjab Kings": ["PBKS", "#d71920"],
  "Rajasthan Royals": ["RR", "#d6277f"],
  "Rising Pune Supergiant": ["RPS", "#7b2d8e"],
  "Royal Challengers Bengaluru": ["RCB", "#a50f1c"],
  "Sunrisers Hyderabad": ["SRH", "#c94a0c"],
};
const jerseyOf = (team) => JERSEYS[team] ?? [team.split(/\s+/).map((word) => word[0]).join(""), "#5b6b86"];

export function JourneyGame() {
  const [state, dispatch] = useGameStore(journeyStore);

  if (!state) {
    return (
      <div className="stage grid min-h-dvh place-items-center" aria-busy="true">
        <span className="sr-only">Loading game…</span>
        <span className="size-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" />
      </div>
    );
  }
  if (state.phase === PHASES.SETUP) {
    return <Setup state={state} onStart={(teams, settings) => dispatch({ type: ACTIONS.START_GAME, teams, settings, seed: Math.random() })} />;
  }
  if (state.phase === PHASES.FINISHED) {
    return <FinalResults teams={state.teams} rounds={state.round} onPlayAgain={() => dispatch({ type: ACTIONS.NEW_GAME })} />;
  }
  return <Play state={state} dispatch={dispatch} />;
}

/* ------------------------------------------------------------------ */

function Setup({ state, onStart }) {
  const [deck, setDeck] = useState(state.settings.deck);
  const [turnSeconds, setTurnSeconds] = useState(state.settings.turnSeconds);
  return (
    <TeamSetup
      eyebrow={`Cricket game · IPL · ${DECKS.find((d) => d.value === deck).ids.length} players`}
      title={
        <>
          Jersey
          {" "}
          <span className="text-accent-2">Journey</span>
        </>
      }
      intro="One player, all the IPL teams he played for, one at a time. Who is he?"
      rules={RULES}
      initialTeams={state.teams}
      onStart={(drafts) => onStart(drafts, { turnSeconds, deck })}
    >
      <section className="card flex flex-col gap-5 rounded-2xl p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="deck-heading" className="font-display text-lg font-semibold tracking-tight">
              Players
            </h2>
            <p className="text-sm text-muted">Stars are the {DECKS[0].ids.length} biggest names who changed teams.</p>
          </div>
          <Segmented labelledBy="deck-heading" value={deck} onChange={setDeck} options={DECKS} className="w-full sm:w-auto sm:min-w-80" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div>
            <h2 id="timer-heading" className="font-display text-lg font-semibold tracking-tight">
              Time per player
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
      <p className="px-1 text-center text-xs text-subtle">{CREDIT}</p>
    </TeamSetup>
  );
}

/* ------------------------------------------------------------------ */

function Play({ state, dispatch }) {
  const [confirmEnd, setConfirmEnd] = useState(false);
  const team = selectActiveTeam(state);
  const solo = state.teams.length === 1;
  const card = selectCard(state);
  const playing = state.phase === PHASES.PLAYING;
  const timed = playing && state.endsAt != null;
  const now = useClock(timed);
  const left = timed ? Math.max(0, state.endsAt - now) : 0;
  const worth = worthNow(state);
  const teamsLeft = card.trail.length - state.stops;
  const event = state.lastEvent;

  const guess = useTypedGuess({
    enabled: playing,
    resetKey: `${state.round}-${state.activeTeamIndex}-${state.cardId}`,
    onSubmit: (text) => dispatch({ type: ACTIONS.GUESS, text, now: Date.now() }),
  });

  const timedOut = timed && left <= 0;
  useEffect(() => {
    if (timedOut) dispatch({ type: ACTIONS.TIME_UP, now: Date.now() });
  }, [timedOut, dispatch]);

  // Laptop keys: Enter starts the turn and moves on after it (typing happens in the box).
  const onKeyDown = useEffectEvent((e) => {
    if (confirmEnd || e.key !== "Enter" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable], button")) return;
    if (state.phase === PHASES.READY) dispatch({ type: ACTIONS.START_TURN, now: Date.now() });
    else if (state.phase === PHASES.RESULT) dispatch({ type: ACTIONS.NEXT_TURN, seed: Math.random() });
  });
  useEffect(() => {
    const handler = (e) => onKeyDown(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const roundPoints = state.result?.points ? { [state.result.teamId]: state.result.points } : {};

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
      <FeedbackToast message={playing ? feedback(event) : null} />
      <Scoreboard teams={state.teams} activeTeamId={state.phase === PHASES.RESULT ? null : team.id} roundPoints={roundPoints} />

      {state.phase === PHASES.READY ? (
        <ReadyCard team={team} solo={solo} eyebrow={`Round ${state.round}`} seconds={state.settings.turnSeconds} onStart={() => dispatch({ type: ACTIONS.START_TURN, now: Date.now() })}>
          <p className="mt-4 text-sm text-muted">
            A player with <strong className="text-foreground">{plural(card.trail.length, "team")}</strong> on his journey. Name him on the first for {START_POINTS}.
          </p>
        </ReadyCard>
      ) : state.phase === PHASES.RESULT ? (
        <Result state={state} dispatch={dispatch} card={card} />
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between gap-3 sm:mt-5">
            <TurnIndicator solo={solo} team={team} hint="A wrong guess shows the next team" />
            {timed ? <Countdown remainingMs={left} totalMs={state.settings.turnSeconds * 1000} color={team.color} /> : null}
          </div>

          <section aria-label="The player's journey" className="card mt-3 rounded-2xl p-4 sm:mt-5 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h1 className="font-display text-base font-semibold sm:text-lg">
                Team {state.stops} of {card.trail.length}
              </h1>
              <p className="text-right leading-none">
                <span className="block text-xs font-medium text-subtle">Worth</span>
                <span key={worth} className="anim-pop inline-block font-display text-2xl font-semibold tabular-nums text-accent-3">
                  {worth}
                </span>
              </p>
            </div>

            <Trail trail={card.trail.slice(0, state.stops)} years={state.hints.includes("years")} hidden={teamsLeft} />

            <ul className="mt-4 grid grid-cols-2 gap-2" aria-label="Hints">
              {HINTS.map(({ key, label }) => (
                <li key={key}>
                  {state.hints.includes(key) ? (
                    <p className="anim-pop box-well flex min-h-12 flex-col justify-center rounded-xl px-3 py-1.5 leading-tight">
                      <span className="text-xs text-subtle">{label}</span>
                      <span className="text-sm font-semibold">{card.hints[key]}</span>
                    </p>
                  ) : (
                    <button type="button" className="btn btn-secondary h-full min-h-12 w-full px-3 text-sm" onClick={() => dispatch({ type: ACTIONS.HINT, hint: key })}>
                      {label} <Cost points={hintCost(state)} />
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </section>

          <GuessInput
            guess={guess}
            focusKey={event?.seq}
            id="journey-guess"
            label="Player name"
            placeholder="Type the player’s name"
            shakeKey={event?.type === "wrong" ? `miss-${event.seq}` : null}
            className="mt-4 max-w-none!"
          />

          {state.guesses.length ? (
            <ul aria-label="Wrong guesses" className="mt-3 flex flex-wrap gap-1.5">
              {state.guesses.map((id) => (
                <li key={id} className="chip px-2.5 py-1 text-xs text-muted line-through decoration-miss/70">
                  {getPlayer(id).name}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-3 grid grid-cols-2 gap-3">
            <button type="button" className="btn btn-secondary h-12 px-3 text-base" onClick={() => dispatch({ type: ACTIONS.NEXT_STOP })} disabled={!teamsLeft}>
              {teamsLeft ? (
                <>
                  Next team <Cost points={stopCost(state)} />
                </>
              ) : (
                "No more teams"
              )}
            </button>
            <button type="button" className="btn btn-secondary h-12 px-3 text-base" onClick={() => dispatch({ type: ACTIONS.GIVE_UP })}>
              <EyeIcon size={18} /> Give up
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirmEnd}
        title="End the game?"
        body="We’ll skip to the final standings. Points already won stay."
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

/** What a button takes off the points: nothing once they're at their lowest. */
function Cost({ points }) {
  return points ? <span className="text-miss tabular-nums">−{points}</span> : <span className="text-subtle">free</span>;
}

/** The teams so far, top to bottom, joined like stops on a route. `hidden`: how many are still to come. */
function Trail({ trail, years, hidden = 0 }) {
  return (
    <ol className="mt-3" aria-live="polite">
      {trail.map((stop, i) => {
        const [code, color] = jerseyOf(stop.team);
        return (
          <li key={i} className="anim-rise relative flex items-center gap-3 pb-2.5 last:pb-0">
            {i < trail.length - 1 || hidden ? <TrailLine /> : null}
            <span
              className="relative grid h-10 w-14 shrink-0 place-items-center rounded-lg font-display text-sm font-semibold"
              style={{ background: color, color: teamInk(color) }}
              aria-hidden="true"
            >
              {code}
            </span>
            <span className="min-w-0 leading-tight">
              <span className="block font-display font-semibold sm:text-lg">{stop.team}</span>
              {years ? <span className="block text-sm tabular-nums text-muted">{stop.years}</span> : null}
            </span>
          </li>
        );
      })}
      {hidden ? (
        <li className="flex items-center gap-3">
          <span className="grid h-10 w-14 shrink-0 place-items-center rounded-lg border-2 border-dashed border-line-strong font-display text-sm font-semibold text-subtle" aria-hidden="true">
            ?
          </span>
          <span className="text-sm text-muted">{plural(hidden, "more team")} to come</span>
        </li>
      ) : null}
    </ol>
  );
}

function TrailLine() {
  return <span className="absolute bottom-0 left-7 top-5 w-0.5 -translate-x-1/2 bg-line-strong" aria-hidden="true" />;
}

/** The toast after a guess that didn't settle the card. */
function feedback(event) {
  const say = (tone, title, detail) => ({ id: event.seq, tone, title, detail });
  switch (event?.type) {
    case "wrong":
      if (event.sameTrail) return say("miss", `Not ${event.guess}`, "Same teams, different player!");
      return say("miss", `Not ${event.guess}`, event.shows === "team" ? "Here’s his next team" : event.shows === "hint" ? "Here’s a hint" : "Keep guessing!");
    case "unclear":
      return say("info", `Which “${event.guess}”?`, "Type the full name");
    case "unknown":
      return say("info", `Can’t place “${event.guess}”`, "Check the spelling");
    case "repeat":
      return say("info", `You’ve tried ${event.guess}`, "Someone else?");
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */

function Result({ state, dispatch, card }) {
  const team = selectActiveTeam(state);
  const next = selectNextTeam(state);
  const solo = state.teams.length === 1;
  const { outcome, points, stops, hints } = state.result;
  const got = outcome === "got";
  // This round so far, in play order.
  const order = state.teams.map((_, i) => state.teams[(state.activeTeamIndex - state.turnInRound + i + state.teams.length) % state.teams.length]);

  return (
    <>
      {got ? <Confetti /> : null}
      <section className="relative pt-5 text-center sm:pt-8">
        <h1 className="anim-rise font-display text-title font-semibold" style={{ color: got ? teamText(team.color) : "var(--miss)" }}>
          {got ? (solo ? "Got him!" : `${team.name} got him!`) : outcome === "timeout" ? "Time’s up!" : solo ? "Missed him" : `${team.name} missed him`}
        </h1>
        <p className="anim-rise mt-2 text-muted">
          {got ? `${plural(stops, "team")}${hints ? `, ${plural(hints, "hint")}` : ""}: +${points}` : "No points this time."}
        </p>
      </section>

      <section className="card anim-rise relative mt-5 rounded-2xl p-4 sm:p-5" style={{ animationDelay: "100ms" }} aria-labelledby="answer-heading">
        <p className="text-xs font-medium text-subtle">The player</p>
        <h2 id="answer-heading" className="font-display text-xl font-semibold leading-tight sm:text-2xl">
          {card.answer}
        </h2>
        <p className="mt-0.5 text-sm text-muted">
          {card.hints.position} · {card.hints.numbers}
        </p>
        <Trail trail={card.trail} years />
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
                    {!r ? (
                      <span className="text-subtle">{t.id === next?.id ? "Up next" : "Waiting"}</span>
                    ) : r.points ? (
                      <span className="font-display text-base font-semibold">+{r.points}</span>
                    ) : (
                      <span className="text-miss">{r.outcome === "timeout" ? "Time’s up" : "Missed"}</span>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <div className="relative mt-6 flex flex-col gap-3 sm:flex-row-reverse">
        <button type="button" autoFocus className="btn btn-primary h-12 text-base sm:flex-1" onClick={() => dispatch({ type: ACTIONS.NEXT_TURN, seed: Math.random() })}>
          <span className="min-w-0 truncate">{next ? `Next: ${next.name}` : solo ? "Next player" : `Start round ${state.round + 1}`}</span> <ArrowRightIcon size={20} />
        </button>
        <button type="button" className="btn btn-secondary h-12 px-8 text-base" onClick={() => dispatch({ type: ACTIONS.END_GAME })}>
          <FlagIcon size={18} /> Finish game
        </button>
      </div>
    </>
  );
}

"use client";

import { Scoreboard } from "@/components/game/Scoreboard";
import { Confetti } from "@/components/game/Confetti";
import { NightActions } from "@/components/game/NightActions";
import { placesByScore } from "@/lib/games/game-night/engine";
import { GameShell } from "@/components/game/GameShell";
import { RefreshIcon, TrophyIcon } from "@/components/ui/icons";
import { leadingTeams, teamInk } from "@/lib/games/core/teams";
import { ACTIONS } from "@/lib/games/hi-lo/engine";
import { PlayingCard } from "./PlayingCard";

export function FinishedScreen({ state, dispatch }) {
  const solo = state.teams.length === 1;
  const hand = state.settings.handSize;
  const leaders = leadingTeams(state.teams);
  const champion = !solo && leaders.length === 1 ? leaders[0] : null;
  const result = state.result;
  const best = state.bests[String(hand)];
  const kept = solo ? state.teams[0].score : 0;
  const celebrate = solo ? result?.newBest && kept > 0 : leaders.length > 0;

  const headline = solo
    ? result?.newBest && result.previousBest != null
      ? "New best!"
      : `You won ${kept} ${kept === 1 ? "card" : "cards"}`
    : champion
      ? `${champion.name} wins!`
      : leaders.length > 1
        ? `It’s a tie between ${leaders.map((t) => t.name).join(" & ")}`
        : "Nobody won a card";

  // The winner's (or your) won cards, fanned out.
  const showcaseId = solo ? state.teams[0].id : champion?.id;
  const showcase = showcaseId ? (state.won[showcaseId] ?? []) : [];

  return (
    <GameShell teamColor={champion?.color}>
      {celebrate ? <Confetti count={60} /> : null}

      <section className="relative pt-4 text-center sm:pt-8">
        <div
          className="anim-pop mx-auto grid size-16 place-items-center rounded-2xl"
          style={{
            color: champion ? teamInk(champion.color) : "var(--btn-primary-fg)",
            background: champion?.color ?? "var(--btn-primary-bg)",
            "--tint": champion?.color ?? "var(--btn-primary-depth)",
          }}
        >
          <TrophyIcon size={30} />
        </div>
        <p className="anim-rise mt-6 text-xs font-medium text-subtle">
          {hand} cards each{state.bestStreak > 1 ? ` · longest run ${state.bestStreak}` : ""}
        </p>
        <h1 className="anim-rise mt-3 font-display text-title font-semibold">{headline}</h1>
        {solo ? (
          <p className="anim-rise mt-3 text-muted">
            {result?.complete === false
              ? "Ended early, so this hand doesn’t count toward your best."
              : result?.newBest && result.previousBest != null
                ? `Up from ${result.previousBest} on a ${hand}-card hand.`
                : best != null
                  ? `Your best with ${hand} cards: ${best}.`
                  : null}
          </p>
        ) : null}
      </section>

      {showcase.length ? <WonCards cards={showcase} /> : null}

      {solo ? null : (
        <section className="relative mt-6" aria-labelledby="standings-heading">
          <h2 id="standings-heading" className="mb-3 px-1 font-display text-lg font-semibold tracking-tight">
            Cards won
          </h2>
          <Scoreboard variant="ranked" teams={state.teams} />
        </section>
      )}

      <NightActions places={placesByScore(state.teams)} onReplay={() => dispatch({ type: ACTIONS.NEW_GAME })}>
        <div className="relative mt-6">
          <button type="button" autoFocus className="btn btn-primary h-12 w-full text-base" onClick={() => dispatch({ type: ACTIONS.NEW_GAME })}>
            <RefreshIcon size={20} /> Play again
          </button>
        </div>
      </NightActions>
    </GameShell>
  );
}

/**
 * The cards won, laid out in rows like cards dealt onto a table: small upright
 * cards that wrap onto as many rows as needed. Nothing is rotated or pulled
 * sideways, so however many cards a long run wins, the rows never get wider
 * than the screen (no horizontal scrolling).
 */
function WonCards({ cards }) {
  return (
    <section className="anim-rise relative mt-6" aria-label={`${cards.length} cards won`} style={{ animationDelay: "120ms" }}>
      <p className="mb-3 text-center text-xs font-medium text-subtle">
        {cards.length} {cards.length === 1 ? "card" : "cards"} won
      </p>
      <ul className="mx-auto flex max-w-xl flex-wrap justify-center gap-1.5 sm:gap-2">
        {cards.map((card, i) => (
          <li
            key={`${card}-${i}`}
            className="won-card w-[clamp(2.25rem,11vw,3.5rem)]"
            style={{ animationDelay: `${Math.min(i, 30) * 35}ms` }}
          >
            <PlayingCard card={card} />
          </li>
        ))}
      </ul>
    </section>
  );
}

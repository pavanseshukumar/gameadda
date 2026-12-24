"use client";

import Link from "next/link";
import { Scoreboard } from "./Scoreboard";
import { Confetti } from "./Confetti";
import { NightActions } from "@/components/game/NightActions";
import { placesByScore } from "@/lib/games/game-night/engine";
import { GameShell } from "./GameShell";
import { RefreshIcon, TrophyIcon } from "@/components/ui/icons";
import { leadingTeams, teamInk } from "@/lib/games/core/teams";

/**
 * Shared end-of-game screen: champion (or tie), final standings, play again.
 *
 * @param {{ teams: { id: string, name: string, color: string, score: number }[], rounds: number, onPlayAgain: () => void }} props
 */
export function FinalResults({ teams, rounds, onPlayAgain }) {
  const solo = teams.length === 1;
  const leaders = leadingTeams(teams);
  const champion = leaders.length === 1 ? leaders[0] : null;
  // Solo: no winner to crown, just the score.
  const headline = solo
    ? teams[0].score > 0
      ? `${teams[0].score} points in ${rounds} ${rounds === 1 ? "round" : "rounds"}!`
      : "No points this time"
    : champion
    ? `${champion.name} wins!`
    : leaders.length > 1
      ? `It’s a tie between ${leaders.map((t) => t.name).join(" & ")}`
      : "No points this time";

  return (
    <GameShell teamColor={champion?.color}>
      {leaders.length ? <Confetti count={60} /> : null}

      <section className="relative pt-4 text-center sm:pt-8">
        <div
          className="anim-pop mx-auto grid size-16 place-items-center rounded-2xl"
          style={{ color: champion ? teamInk(champion.color) : "var(--mark-ink)", background: champion?.color ?? "var(--accent)", "--tint": champion?.color ?? "var(--accent)" }}
        >
          <TrophyIcon size={30} />
        </div>
        <p className="anim-rise mt-6 text-xs font-medium text-subtle">
          Final results · {rounds} {rounds === 1 ? "round" : "rounds"}
        </p>
        <h1 className="anim-rise mt-3 font-display text-title font-semibold">
          {headline}
        </h1>
      </section>

      <section className="relative mt-6">
        <Scoreboard variant="ranked" teams={teams} />
      </section>

      <NightActions places={placesByScore(teams)} onReplay={onPlayAgain}>
        <div className="relative mt-6 flex flex-col gap-3 sm:flex-row-reverse">
          <button type="button" autoFocus className="btn btn-primary h-12 text-base sm:flex-1" onClick={onPlayAgain}>
            <RefreshIcon size={20} /> Play again
          </button>
          <Link href="/" className="btn btn-secondary h-12 px-8 text-base">
            All games
          </Link>
        </div>
      </NightActions>
    </GameShell>
  );
}

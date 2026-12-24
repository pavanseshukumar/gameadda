"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRightIcon } from "@/components/ui/icons";
import { teamText } from "@/lib/games/core/teams";
import { ACTIONS, isDouble, pointsForPlaces } from "@/lib/games/game-night/engine";
import { useNight } from "@/lib/games/game-night/useNight";

/**
 * The buttons under a game's final results. On an ordinary game they're `children`. When
 * the game is part of a game night, they become the night's: what each team earns, and
 * on to the night's scores.
 *
 * @param {{ places: string[][], onReplay: () => void, children: React.ReactNode }} props
 *   `places`: team ids by place, ties together (placesByScore / placesBy)
 */
export function NightActions({ places, onReplay, children }) {
  const router = useRouter();
  const { night, dispatch, slug, current } = useNight();
  // Kept while the next page loads: once recorded, this game is no longer the night's current one.
  const [sent, setSent] = useState(null);

  // Next keeps a left page mounted but hidden: hiding runs this, so coming back shows the ordinary buttons.
  useEffect(() => () => setSent(null), []);

  // `started`: only a game begun from the night counts, not an older one still on its results screen.
  if (!(current && night.started) && !sent) return children;

  const { points, game, total, double } = sent ?? {
    points: pointsForPlaces(places, isDouble(night)),
    game: night.results.length + 1,
    total: night.games.length,
    double: isDouble(night),
  };
  const teams = [...night.teams].sort((a, b) => (points[b.id] ?? 0) - (points[a.id] ?? 0));

  return (
    <section className="card anim-rise relative mt-6 rounded-2xl p-4 sm:p-5" aria-labelledby="night-heading">
      <h2 id="night-heading" className="font-display text-lg font-semibold">
        For game night
      </h2>
      <p className="text-sm text-muted">
        Game {game} of {total}
        {double ? ". The last one counts double!" : ""}
      </p>
      <ul className="mt-2 divide-y divide-line">
        {teams.map((team) => (
          <li key={team.id} className="flex items-baseline justify-between gap-3 py-2">
            <span className="min-w-0 break-words font-medium" style={{ color: teamText(team.color) }}>
              {team.name}
            </span>
            <span className="font-display text-lg font-semibold tabular-nums">+{points[team.id] ?? 0}</span>
          </li>
        ))}
      </ul>
      <button
        type="button"
        autoFocus
        disabled={!!sent}
        className="btn btn-primary mt-3 h-12 w-full text-base"
        onClick={() => {
          setSent({ points, game, total, double });
          dispatch({ type: ACTIONS.RECORD, slug, places });
          router.push("/game-night");
        }}
      >
        {game === total ? "See who won the night" : "Add to the night"} <ArrowRightIcon size={20} />
      </button>
      <button type="button" disabled={!!sent} className="btn btn-ghost mt-1 h-11 w-full text-sm" onClick={onReplay}>
        Don’t count it, play again
      </button>
    </section>
  );
}

/** The top bar's way back: to the night while one of its games is on, else to the hub. */
export function BackLink({ children }) {
  const { current } = useNight();
  return (
    <Link href={current ? "/game-night" : "/"} className="flex min-h-11 items-center gap-0.5 rounded-full pl-1 pr-3 text-sm font-medium sm:text-base">
      {children}
      {current ? (
        <span>Game night</span>
      ) : (
        <>
          <span className="sm:hidden">Games</span>
          <span className="hidden sm:inline">All games</span>
        </>
      )}
    </Link>
  );
}

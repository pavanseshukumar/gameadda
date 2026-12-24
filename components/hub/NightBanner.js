"use client";

import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/icons";
import { useGameStore } from "@/lib/games/core/useGameStore";
import { PHASES } from "@/lib/games/game-night/engine";
import { nightStore } from "@/lib/games/game-night/store";

/** The hub's way into a game night, or back into the one that's on. */
export function NightBanner() {
  const [night] = useGameStore(nightStore);
  const on = night?.phase === PHASES.PLAYING;
  return (
    <Link href="/game-night" className="night-banner">
      <span className="min-w-0">
        <span className="block font-display text-lg font-semibold leading-tight">{on ? "Back to game night" : "Game night"}</span>
        <span className="block text-sm leading-snug">
          {on ? `Game ${night.results.length + 1} of ${night.games.length} is waiting.` : "Pick 3 to 5 movie games. Same teams, one running score."}
        </span>
      </span>
      <ArrowRightIcon size={22} className="shrink-0" />
    </Link>
  );
}

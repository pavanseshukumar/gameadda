"use client";

import { usePathname } from "next/navigation";
import { useGameStore } from "../core/useGameStore";
import { currentSlug } from "./engine";
import { nightStore } from "./store";
import { turnsFor, turnsLeft } from "./turns";

/**
 * The game night, from inside a game. `current` is true when this page's game is the one
 * the night is on; any other game plays as usual, night or not. `turns` is then how long
 * it runs (see turns.js), else null.
 */
export function useNight() {
  const [night, dispatch] = useGameStore(nightStore);
  const slug = usePathname()?.match(/^\/games\/([^/]+)/)?.[1] ?? null;
  const current = slug != null && currentSlug(night) === slug;
  return { night, dispatch, slug, current, turns: current ? turnsFor(night.turns, slug) : null };
}

/**
 * Turns to go in the night's game once `played` are done, or null outside a night (no limit).
 * `played` counts single teams' turns, except in Hot & Cold, where it's rounds.
 */
export function useTurnsLeft(played, teamCount) {
  const { night, slug, current, turns } = useNight();
  return current && night.started ? turnsLeft(slug, turns, teamCount, played) : null;
}

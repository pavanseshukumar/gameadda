"use client";

import { usePathname } from "next/navigation";
import { useGameStore } from "../core/useGameStore";
import { currentSlug } from "./engine";
import { nightStore } from "./store";

/**
 * The game night, from inside a game. `current` is true when this page's game is the one
 * the night is on; any other game plays as usual, night or not.
 */
export function useNight() {
  const [night, dispatch] = useGameStore(nightStore);
  const slug = usePathname()?.match(/^\/games\/([^/]+)/)?.[1] ?? null;
  return { night, dispatch, slug, current: slug != null && currentSlug(night) === slug };
}

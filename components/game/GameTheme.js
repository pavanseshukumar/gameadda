import { PageTheme } from "@/components/game/PageTheme";
import { PAGE_TINTS } from "@/lib/games/core/tints";
import { findGame } from "@/lib/games/registry";

/** Next's `viewport` export for a game's layout: the light tint, which components/app/mode.js swaps in dark mode. */
export function gameViewport(slug) {
  return { themeColor: PAGE_TINTS[findGame(slug).color].light };
}

/**
 * Wraps every screen of a game in its look, read from the registry: its hub card's colour
 * (`hue-*`), its second colour (`pop-*`), and its display face and props (`theme-*`).
 */
export function GameTheme({ slug, className = "", children }) {
  const { color, pop, theme } = findGame(slug);
  return (
    <div className={`game-theme theme-${theme} hue-${color} pop-${pop} flex min-h-dvh flex-1 flex-col ${className}`}>
      <PageTheme name={theme} hue={color} />
      {children}
    </div>
  );
}

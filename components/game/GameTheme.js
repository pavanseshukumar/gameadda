import { PageTheme } from "@/components/game/PageTheme";
import { findGame } from "@/lib/games/registry";

/** Page tints, for the browser's own bar. Keep in step with `--page` on the `.hue-*` classes (app/globals.css). */
const PAGE_TINTS = {
  mango: "#fff1cc",
  lime: "#f1facb",
  mint: "#d9f7ea",
  sky: "#ddf3ff",
  lilac: "#f0eaff",
  pink: "#ffe6f1",
  coral: "#ffe7e0",
  violet: "#ece6ff",
  cobalt: "#e4ebff",
  pine: "#dcebe4",
  plum: "#f7e2ec",
};

/** Next's `viewport` export for a game's layout. */
export function gameViewport(slug) {
  return { themeColor: PAGE_TINTS[findGame(slug).color] };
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

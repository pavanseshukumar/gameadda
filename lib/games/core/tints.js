/**
 * Page tints as literal hex, for the browser's own bar (it can't read CSS variables).
 * Keep in step with `--page` on the `.hue-*` classes: app/globals.css for light,
 * app/dark-mode.css for dark.
 */
export const PAGE_TINTS = {
  mango: { light: "#fff1cc", dark: "#281f23" },
  lime: { light: "#f1facb", dark: "#222425" },
  mint: { light: "#d9f7ea", dark: "#1a222a" },
  sky: { light: "#ddf3ff", dark: "#1c2032" },
  lilac: { light: "#f0eaff", dark: "#221d33" },
  pink: { light: "#ffe6f1", dark: "#281b2d" },
  coral: { light: "#ffe7e0", dark: "#291923" },
  violet: { light: "#ece6ff", dark: "#1b1532" },
  cobalt: { light: "#e4ebff", dark: "#151731" },
  pine: { light: "#dcebe4", dark: "#131923" },
  plum: { light: "#f7e2ec", dark: "#201124" },
};

/** The hub's banner. */
export const HUB_TINT = { light: "#ffd21f", dark: "#241d42" };

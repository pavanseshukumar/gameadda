import { HUB_TINT, PAGE_TINTS } from "@/lib/games/core/tints";

/**
 * Light or dark, kept as `data-mode` on <html> (colours: app/dark-mode.css).
 * It follows the device until someone taps the button; from then on this device
 * remembers their choice.
 */

const KEY = "gameadda:mode";
const DARK = "(prefers-color-scheme: dark)";

/** Runs in <head> before anything is painted, so a dark page never flashes white. Same rule as `chosen()`. */
export const MODE_SCRIPT = `(function(){var m;try{m=localStorage.getItem("${KEY}")}catch(e){}if(m!=="dark"&&m!=="light")m=matchMedia("${DARK}").matches?"dark":"light";document.documentElement.setAttribute("data-mode",m)})()`;

const listeners = new Set();

function saved() {
  try {
    const mode = window.localStorage.getItem(KEY);
    return mode === "dark" || mode === "light" ? mode : null;
  } catch {
    return null; // storage blocked: follow the device
  }
}

const chosen = () => saved() ?? (window.matchMedia(DARK).matches ? "dark" : "light");

function show(mode) {
  document.documentElement.dataset.mode = mode;
  tintBar();
  listeners.forEach((listener) => listener());
}

/** Pages declare their light tint (`viewport.themeColor`); in dark mode the browser's bar gets the matching dark one. */
const TINTS = [HUB_TINT, ...Object.values(PAGE_TINTS)];
function tintBar() {
  const mode = getMode();
  for (const meta of document.head.querySelectorAll('meta[name="theme-color"]')) {
    const tint = TINTS.find(({ light, dark }) => meta.content === light || meta.content === dark);
    if (tint && meta.content !== tint[mode]) meta.content = tint[mode];
  }
}

export function getMode() {
  return document.documentElement.dataset.mode === "dark" ? "dark" : "light";
}

export function subscribeMode(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toggleMode() {
  const mode = getMode() === "dark" ? "light" : "dark";
  try {
    window.localStorage.setItem(KEY, mode);
  } catch {
    // storage blocked: it lasts until the page is closed
  }
  show(mode);
}

/** Started once, by AppSetup: follows the device, other tabs, and each new page's bar colour. */
export function watchMode() {
  const update = () => show(chosen());
  const onStorage = (event) => {
    if (event.key === KEY || event.key === null) update();
  };
  const device = window.matchMedia(DARK);
  const bar = new MutationObserver(tintBar);
  update();
  device.addEventListener("change", update);
  window.addEventListener("storage", onStorage);
  bar.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["content"] });
  return () => {
    device.removeEventListener("change", update);
    window.removeEventListener("storage", onStorage);
    bar.disconnect();
  };
}

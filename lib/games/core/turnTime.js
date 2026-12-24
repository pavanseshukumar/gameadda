/**
 * Time settings: every game offers a few quick choices plus a custom time.
 * All values are whole seconds.
 */

/** Range and stepper size for a custom turn timer. */
export const TURN_LIMITS = Object.freeze({ min: 10, max: 600, step: 5 });

/**
 * A time setting from a setup screen or a save: a quick choice (0 is only "off" where
 * a game lists it) or a custom time within the limits. Anything else becomes `fallback`.
 */
export function pickSeconds(value, options, fallback, limits = TURN_LIMITS) {
  if (options.includes(value)) return value;
  return Number.isInteger(value) && value >= limits.min && value <= limits.max ? value : fallback;
}

/** 330 → "5:30" */
export function formatClock(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Short label: "45s", "90s", "2 min", "2:30 min". */
export function formatSeconds(seconds) {
  if (seconds < 100) return `${seconds}s`;
  return `${seconds % 60 ? formatClock(seconds) : seconds / 60} min`;
}

/** What a running clock shows: bare seconds, or m:ss when the whole turn is 100 seconds or more. */
export function clockText(seconds, totalSeconds) {
  return totalSeconds >= 100 ? formatClock(seconds) : String(seconds);
}

/** 9870 → "9.87" (seconds, two decimals). */
export const seconds = (ms) => (ms / 1000).toFixed(2);

/** How far off, in words: "0.13 s early", "0.40 s late", "spot on". */
export function missText(elapsedMs, targetMs) {
  const diff = elapsedMs - targetMs;
  if (Math.abs(diff) < 5) return "spot on";
  return `${seconds(Math.abs(diff))} s ${diff < 0 ? "early" : "late"}`;
}

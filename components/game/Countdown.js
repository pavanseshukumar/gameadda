import { clockText, formatClock } from "@/lib/games/core/turnTime";

/**
 * Countdown on a solid block, with a bar that drains along the bottom. Turns red and pulses in the last `urgentAt` seconds.
 *
 * Turns of 100 seconds or more show m:ss; `format="clock"` always does.
 *
 * @param {{ remainingMs: number, totalMs: number, color?: string, urgentAt?: number, paused?: boolean, format?: "seconds" | "clock" }} props
 */
export function Countdown({ remainingMs, totalMs, color = "var(--team)", urgentAt = 10, paused = false, format = "seconds" }) {
  const seconds = Math.ceil(remainingMs / 1000);
  const progress = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
  const urgent = !paused && seconds <= urgentAt && seconds > 0;
  const text = format === "clock" ? formatClock(seconds) : clockText(seconds, totalMs / 1000);
  const clock = text.includes(":");

  return (
    <div
      className={`countdown relative grid h-11 min-w-14 shrink-0 place-items-center overflow-hidden rounded-xl px-3 pb-1.5 sm:h-12 sm:min-w-16 ${
        urgent ? "bg-miss text-mark-ink" : "bg-foreground text-panel"
      }`}
      data-urgent={urgent}
      role="timer"
      aria-label={`${seconds} seconds left${paused ? ", paused" : ""}`}
      style={{ "--team": urgent ? "var(--miss)" : color }}
    >
      <span
        className="absolute bottom-0 left-0 h-1.5 w-full origin-left"
        style={{ background: urgent ? "var(--mark-ink)" : color, transform: `scaleX(${progress})`, transition: "transform 200ms linear" }}
        aria-hidden="true"
      />
      <span
        className={`font-display font-semibold leading-none tabular-nums ${clock ? "text-base sm:text-lg" : "text-xl sm:text-2xl"}`}
        aria-hidden="true"
      >
        {paused ? "❚❚" : text}
      </span>
    </div>
  );
}

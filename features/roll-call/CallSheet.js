/**
 * The call sheet: numbered lines with the character names read out so far, the
 * rest still blank. `shown` (round end) marks which names the team had seen.
 */
export function CallSheet({ names, total, shown = names.length, compact = false, className = "", children }) {
  const lines = Array.from({ length: total }, (_, i) => names[i] ?? null);
  return (
    <div className={`call-sheet rounded-[1.1rem] px-4 pb-4 pt-3 sm:rounded-[1.4rem] sm:px-6 sm:pb-6 sm:pt-4 ${className}`}>
      <p className="flex items-baseline justify-between text-[0.7rem] font-bold uppercase tracking-[0.18em] text-subtle sm:text-xs">
        <span>Call sheet</span>
        <span className="tabular-nums">
          {Math.min(shown, total)} / {total}
        </span>
      </p>
      <ol className={compact ? "mt-2 space-y-1" : "mt-2 space-y-1.5 sm:mt-3 sm:space-y-2"}>
        {lines.map((name, i) => {
          const seen = i < shown;
          return (
            <li key={i} className="call-line flex items-baseline gap-3">
              <span className="w-5 shrink-0 text-right text-sm font-bold tabular-nums text-subtle">{i + 1}.</span>
              {name ? (
                <span
                  className={`call-name anim-rise min-w-0 ${compact ? "text-lg sm:text-xl" : "text-2xl sm:text-3xl"} ${seen ? "" : "opacity-55"}`}
                >
                  {name}
                </span>
              ) : (
                <span className={`call-blank flex-1 ${compact ? "h-6" : "h-8 sm:h-10"}`} aria-hidden="true" />
              )}
            </li>
          );
        })}
      </ol>
      {children}
    </div>
  );
}

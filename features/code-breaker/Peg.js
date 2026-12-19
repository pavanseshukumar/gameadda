import { PEGS } from "@/lib/games/code-breaker/engine";

/** One peg: its colour plus a symbol, so it reads without colour too. `null` is an empty hole. */
export function Peg({ index, size = "md", hidden = false, className = "" }) {
  const dims = size === "sm" ? "size-7 text-[0.7rem]" : size === "lg" ? "size-12 text-lg" : "size-10 text-sm";
  if (hidden) return <span className={`code-peg is-hidden grid place-items-center rounded-full font-bold ${dims} ${className}`}>?</span>;
  if (index == null) return <span className={`code-peg is-empty block rounded-full ${dims} ${className}`} />;
  const peg = PEGS[index];
  return (
    <span className={`code-peg grid place-items-center rounded-full font-bold ${dims} ${className}`} style={{ "--peg": peg.color }} data-light={index === 6}>
      <span aria-hidden="true">{peg.symbol}</span>
      <span className="sr-only">{peg.name}</span>
    </span>
  );
}

/** The two clues: dark dots for exact, hollow dots for near, plus the counts in words. */
export function Clues({ exact, near, length }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid grid-cols-3 gap-0.5" aria-hidden="true">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="code-clue size-2.5 rounded-full" data-kind={i < exact ? "exact" : i < exact + near ? "near" : "none"} />
        ))}
      </span>
      <span className="text-xs font-semibold text-muted tabular-nums">
        {exact} exact · {near} near
      </span>
    </span>
  );
}

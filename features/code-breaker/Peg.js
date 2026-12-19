import { PEGS } from "@/lib/games/code-breaker/engine";

/** One peg: its colour plus a symbol, so it reads without colour too. `null` is an empty hole. */
export function Peg({ index, size = "md", hidden = false, mark = null, className = "" }) {
  const dims =
    size === "sm" ? "size-7 text-[0.7rem]" : size === "lg" ? "size-12 text-lg" : size === "fill" ? "aspect-square w-full text-sm" : "size-10 text-sm";
  if (hidden) return <span className={`code-peg is-hidden grid place-items-center rounded-full font-bold ${dims} ${className}`}>?</span>;
  if (index == null) return <span className={`code-peg is-empty block rounded-full ${dims} ${className}`} />;
  const peg = PEGS[index];
  return (
    <span className={`code-peg relative grid place-items-center rounded-full font-bold ${dims} ${className}`} style={{ "--peg": peg.color }} data-light={index === 6} data-mark={mark ?? undefined}>
      <span aria-hidden="true">{peg.symbol}</span>
      <span className="sr-only">
        {peg.name}
        {mark ? `, ${MARK_WORDS[mark]}` : ""}
      </span>
      {mark && mark !== "none" ? (
        <span className="code-mark absolute -bottom-1 -right-1 grid size-3.5 place-items-center rounded-full text-[0.55rem] leading-none" data-kind={mark} aria-hidden="true">
          {mark === "exact" ? "✓" : "↔"}
        </span>
      ) : null}
    </span>
  );
}

const MARK_WORDS = { exact: "right spot", near: "wrong spot", none: "not in the code" };

/** The clue dots in one line: solid for right spot, ring for wrong spot, faint for neither. */
export function Clues({ exact, near, length }) {
  return (
    <span className="flex items-center" aria-label={`${exact} in the right spot, ${near} in the wrong spot`}>
      <span className="flex gap-1" aria-hidden="true">
        {Array.from({ length }, (_, i) => (
          <span key={i} className="code-clue size-2.5 rounded-full" data-kind={i < exact ? "exact" : i < exact + near ? "near" : "none"} />
        ))}
      </span>
    </span>
  );
}

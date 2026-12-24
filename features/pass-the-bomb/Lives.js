import { HeartIcon } from "./HeartIcon";

/** Everyone with their lives left as hearts; players who are out are struck through. */
export function Lives({ players, maxLives, highlightId = null, className = "" }) {
  return (
    <ul className={`grid grid-cols-2 gap-2 sm:grid-cols-3 ${className}`} aria-label="Lives">
      {players.map((p) => {
        const out = p.lives <= 0;
        return (
          <li
            key={p.id}
            className={`bomb-life flex items-center justify-between gap-2 rounded-2xl px-3 py-2 ${out ? "is-out" : ""} ${p.id === highlightId ? "is-hit" : ""}`}
            style={{ "--player": p.color }}
          >
            <span className="flex min-w-0 items-center gap-2">
              <span className="size-2.5 shrink-0 rounded-full" style={{ background: p.color }} aria-hidden="true" />
              <span className={`truncate text-sm font-semibold ${out ? "line-through" : ""}`}>{p.name}</span>
            </span>
            <span className="flex shrink-0 gap-0.5" aria-label={out ? "Out" : `${p.lives} ${p.lives === 1 ? "life" : "lives"} left`}>
              {Array.from({ length: maxLives }, (_, i) => (
                <HeartIcon key={i} filled={i < p.lives} />
              ))}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

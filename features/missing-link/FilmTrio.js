"use client";

/**
 * The three movies as index cards on the pinboard, joined by a red string.
 * size "md": compact one-line cards for the play screen on phones (full size from tablet up);
 * "sm": the round summary.
 */
export function FilmTrio({ films, size = "lg" }) {
  const big = size === "lg";
  const md = size === "md";
  return (
    <ol data-size={size} className={`flex flex-col ${md ? "gap-1.5 sm:gap-2.5" : "gap-2 sm:gap-2.5"}`} aria-label="The three movies">
      {films.map((film, i) => (
        <li key={film.id ?? i} className={`link-ticket flex items-center gap-2.5 rounded-xl sm:gap-3 sm:rounded-2xl ${md ? "px-2.5 py-1.5 sm:px-4 sm:py-3" : "px-3 py-2.5 sm:px-4 sm:py-3"}`}>
          <span className={`link-ticket-num grid shrink-0 place-items-center rounded-full font-display font-bold ${md ? "size-6 text-xs sm:size-8 sm:text-sm" : "size-8 text-sm"}`} aria-hidden="true">
            {i + 1}
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block font-display font-bold leading-tight [overflow-wrap:anywhere] ${big ? "text-xl sm:text-2xl" : md ? "text-lg sm:text-2xl" : "text-base"}`}>{film.title}</span>
          </span>
          {film.year ? <span className="shrink-0 text-sm font-semibold tabular-nums text-subtle">{film.year}</span> : null}
        </li>
      ))}
    </ol>
  );
}

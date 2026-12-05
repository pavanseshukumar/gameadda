"use client";

/** The three movies as ticket stubs, with the link's slot between them. */
export function FilmTrio({ films, size = "lg" }) {
  const big = size === "lg";
  return (
    <ol className="flex flex-col gap-2 sm:gap-2.5" aria-label="The three movies">
      {films.map((film, i) => (
        <li key={film.id ?? i} className="link-ticket flex items-center gap-3 rounded-2xl px-3 py-2.5 sm:px-4 sm:py-3">
          <span className="link-ticket-num grid size-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold" aria-hidden="true">
            {i + 1}
          </span>
          <span className="min-w-0 flex-1">
            <span className={`block font-display font-bold leading-tight [overflow-wrap:anywhere] ${big ? "text-xl sm:text-2xl" : "text-base"}`}>{film.title}</span>
          </span>
          {film.year ? <span className="shrink-0 text-sm font-semibold tabular-nums text-subtle">{film.year}</span> : null}
        </li>
      ))}
    </ol>
  );
}

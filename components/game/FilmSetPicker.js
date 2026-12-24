"use client";

import { Segmented } from "@/components/ui/Controls";
import { FILM_SET_NOTE, filmSetOptions, filmsIn } from "@/lib/games/core/popularFilms";

/**
 * Setup screens' "Popular / All films" choice.
 *
 * @param {{
 *   value: "popular" | "all",
 *   onChange: (value: "popular" | "all") => void,
 *   films?: readonly (string | { id: string })[] | null,   the game's films (or their ids), for the counts
 *   title?: string,
 *   note?: string,
 *   allLabel?: string,        when it isn't only films
 *   stacked?: boolean,        choice under its heading at every width, for screens laid out that way
 *   headingClass?: string,
 * }} props
 */
export function FilmSetPicker({
  value,
  onChange,
  films = null,
  title = "Films",
  note = FILM_SET_NOTE,
  allLabel,
  stacked = false,
  headingClass = stacked ? "text-base sm:text-lg" : "text-lg font-semibold",
}) {
  return (
    <div className={stacked ? "" : "flex flex-wrap items-center justify-between gap-3 px-1"}>
      <div className={stacked ? "mb-3 px-1" : ""}>
        <h2 id="films-heading" className={`font-display tracking-tight ${headingClass}`}>
          {title}
        </h2>
        <p className="text-sm text-muted">{note}</p>
      </div>
      <Segmented
        labelledBy="films-heading"
        value={value}
        onChange={onChange}
        options={filmSetOptions(films ? filmsIn("popular", films).length : null, films?.length, allLabel)}
        className={stacked ? "" : "w-full sm:w-auto sm:min-w-80"}
      />
    </div>
  );
}

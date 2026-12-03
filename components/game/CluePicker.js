"use client";

import { Dialog } from "@/components/ui/Dialog";
import { BulbIcon } from "@/components/ui/icons";
import { CLUE_KINDS, CLUE_LABEL, clueValue } from "@/lib/games/core/movieClues";
import { teamInk } from "@/lib/games/core/teams";

const CLUE_NOTE = {
  year: "When it came out",
  lead: "Who's in it",
  director: "Who directed it",
  music: "Who scored it",
};

/**
 * The picker's choices for a movie: year, starring, director and music.
 * `value` is "" when the movie doesn't have that detail.
 *
 * @typedef {{ kind: string, label: string, note: string, value: string }} ClueOption
 * @returns {ClueOption[]}
 */
export function movieClueOptions(movie) {
  return CLUE_KINDS.map((kind) => ({ kind, label: CLUE_LABEL[kind], note: CLUE_NOTE[kind], value: clueValue(movie, kind) }));
}

/**
 * Sheet where the team picks which clue to get, e.g. year, starring, director or music.
 * Clues already shown are listed with their answer; ones the movie lacks are disabled.
 *
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   onPick: (kind: string) => void,
 *   movie?: object | null,              builds the year / starring / director / music choices
 *   options?: ClueOption[],             or pass the choices directly
 *   shown: string[],                    kinds already revealed
 *   cost?: string,                      e.g. "−20"; shown on each clue (leave out when clues cost no points)
 *   team?: { name: string, color: string } | null,
 *   note?: string,                      line under the title
 * }} props
 */
export function CluePicker({ open, onClose, onPick, movie = null, options, shown, cost, team = null, note }) {
  const choices = options ?? movieClueOptions(movie);
  const firstOpen = choices.findIndex((c) => c.value && !shown.includes(c.kind));

  return (
    <Dialog open={open} onClose={onClose} labelledBy="clue-picker-title" accent={team?.color}>
      <div className="flex items-center gap-3">
        <span
          className="grid size-11 shrink-0 place-items-center rounded-2xl"
          style={{ background: team?.color ?? "var(--accent)", color: team ? teamInk(team.color) : "var(--btn-primary-fg, #fff)" }}
        >
          <BulbIcon size={22} />
        </span>
        <div>
          <h2 id="clue-picker-title" className="font-display text-2xl font-bold tracking-tight">
            Pick a clue
          </h2>
          {note || cost ? <p className="text-sm text-muted">{note ?? `Each clue costs ${cost}.`}</p> : null}
        </div>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-2.5">
        {choices.map(({ kind, label, note: hint, value }, i) => {
          const isShown = shown.includes(kind);
          const missing = !value;
          return (
            <li key={kind}>
              <button
                type="button"
                autoFocus={i === firstOpen}
                className="btn btn-secondary h-full min-h-20 w-full flex-col items-start justify-center gap-1 px-4 py-3 text-left"
                disabled={isShown || missing}
                onClick={() => onPick(kind)}
                aria-label={
                  isShown
                    ? `${label}: ${value}, already shown`
                    : missing
                      ? `${label}: not known for this movie`
                      : cost
                        ? `${label}, costs ${cost}`
                        : label
                }
              >
                <span className="flex w-full items-baseline justify-between gap-2">
                  <span className="font-display text-lg font-bold">{label}</span>
                  {cost && !isShown && !missing ? <span className="text-sm font-semibold text-miss">{cost}</span> : null}
                </span>
                <span className="text-xs font-normal text-subtle">
                  {isShown ? <span className="font-semibold text-muted">{value}</span> : missing ? "Not known for this one" : hint}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 flex justify-end">
        <button type="button" className="btn btn-secondary h-12 px-6" onClick={onClose}>
          Cancel
        </button>
      </div>
    </Dialog>
  );
}

/** The clues shown so far, as small "Label value" chips. */
export function ShownClues({ movie, shown, className = "" }) {
  const items = CLUE_KINDS.filter((kind) => shown.includes(kind) && clueValue(movie, kind));
  if (!items.length) return null;
  return (
    <ul className={`flex flex-wrap gap-1.5 ${className}`} aria-label="Clues">
      {items.map((kind) => (
        <li key={kind} className="chip px-2.5 py-1 text-xs sm:text-sm">
          <span className="text-subtle">{CLUE_LABEL[kind]}</span> <span className="font-semibold">{clueValue(movie, kind)}</span>
        </li>
      ))}
    </ul>
  );
}

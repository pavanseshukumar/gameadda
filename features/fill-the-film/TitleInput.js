"use client";

import { titleLetters } from "@/lib/games/fill-the-film/engine";
import { fitTiles, wordIndexes } from "./MovieRow";

/**
 * The current movie's tiles, big, as the place you type the answer: letters already
 * showing stay put, and typed letters fill the blanks left to right (`typed[k]` goes in
 * the k-th blank). The next blank to fill is marked.
 *
 * In `picking` mode (asking for a letter) the blanks become buttons: tap the one you
 * want to see.
 *
 * @param {{
 *   entry: import("@/lib/games/fill-the-film/engine").ListEntry,
 *   typed: string[],
 *   picking: boolean,
 *   onPick: (letterIndex: number) => void,
 *   shake?: boolean,
 * }} props
 */
export function TitleInput({ entry, typed, picking, onPick, shake = false }) {
  const letters = titleLetters(entry);
  const shown = new Set(entry.revealed);
  const blanks = letters.map((_, i) => i).filter((i) => !shown.has(i));
  const cursor = picking ? -1 : blanks[typed.length] ?? -1;

  return (
    <div className="film-fit w-full">
    <div
      className={`flex flex-wrap justify-center gap-x-3 gap-y-2 ${shake ? "anim-shake" : ""}`}
      style={fitTiles(entry, "2.6rem")}
      role="group"
      aria-label={picking ? "Pick a blank to reveal" : "Your answer"}
    >
      {wordIndexes(entry).map((word, w) => (
        <span key={w} className="film-word">
          {word.map((i) => {
            if (shown.has(i)) {
              return (
                <span key={i} className="film-tile" data-state="shown" aria-label={letters[i]}>
                  {letters[i]}
                </span>
              );
            }
            const k = blanks.indexOf(i);
            if (picking) {
              return (
                <button
                  key={i}
                  type="button"
                  className="film-tile film-tile-pick"
                  data-state="blank"
                  onClick={() => onPick(i)}
                  aria-label={`Reveal letter ${i + 1}`}
                >
                  ?
                </button>
              );
            }
            const char = typed[k] ?? "";
            return (
              <span key={i} className="film-tile" data-state={char ? "typed" : i === cursor ? "cursor" : "blank"} aria-label={char || "blank"}>
                {char}
              </span>
            );
          })}
        </span>
      ))}
    </div>
    </div>
  );
}

/** The full title spelled from the showing letters plus what's typed into the blanks. */
export function composeGuess(entry, typed) {
  const shown = new Set(entry.revealed);
  let k = 0;
  return titleLetters(entry)
    .map((char, i) => (shown.has(i) ? char : (typed[k++] ?? "")))
    .join("");
}

/** How many blanks the current movie has. */
export function blankCount(entry) {
  return titleLetters(entry).length - entry.revealed.length;
}

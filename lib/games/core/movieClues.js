/**
 * Movie clues the players pick from when they ask for a hint, instead of the
 * game handing over a fixed one: the year, who's in it, who directed it, or who
 * did the music. A clue is offered only when the movie has that detail.
 *
 * Movies carry them as optional fields: `year` (number), `lead`, `director` and
 * `music` (display strings such as "S. S. Rajamouli" or "Ilaiyaraaja").
 */

/** In the order the picker lists them. */
export const CLUE_KINDS = Object.freeze(["year", "lead", "director", "music"]);

export const CLUE_LABEL = Object.freeze({ year: "Year", lead: "Starring", director: "Director", music: "Music" });

/** The clue's text for `movie`, or "" when the movie doesn't have it. */
export function clueValue(movie, kind) {
  const value = movie?.[kind];
  if (kind === "year") return typeof value === "number" && Number.isFinite(value) ? String(value) : "";
  return typeof value === "string" ? value.trim() : "";
}

export function isClueKind(kind) {
  return CLUE_KINDS.includes(kind);
}

/** Clue kinds this movie can give. */
export function availableClues(movie) {
  return CLUE_KINDS.filter((kind) => clueValue(movie, kind) !== "");
}

/** True when `kind` is a clue the movie has and that hasn't been shown yet. */
export function canGiveClue(movie, shown, kind) {
  return isClueKind(kind) && clueValue(movie, kind) !== "" && !(shown ?? []).includes(kind);
}

/** Copy just the clue fields of a movie (for engines that keep a trimmed copy in state). */
export function pickClueFields(movie) {
  const fields = {};
  for (const kind of CLUE_KINDS) {
    if (clueValue(movie, kind) === "") continue;
    fields[kind] = movie[kind];
  }
  return fields;
}

/** Shown clue kinds from a saved state: a list, or (older saves) a boolean that meant year + starring. */
export function restoreShownClues(saved, legacyShown) {
  if (Array.isArray(saved)) return saved.filter(isClueKind);
  return legacyShown ? ["year", "lead"] : [];
}

/** Join up to `max` names from a Wikidata "a|b|c" group into "a & b". */
export function joinNames(group, max = 2) {
  return String(group ?? "")
    .split("|")
    .map((name) => name.trim())
    .filter(Boolean)
    .slice(0, max)
    .join(" & ");
}

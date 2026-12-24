/**
 * The names people give their teams and players, kept on this device and shared by
 * every game: rename a team in one game and the next game opens with it.
 *
 * Names belong to a slot (team 1, team 2, …). Only names someone typed are stored;
 * a slot without one shows the game's default, so changing the defaults never
 * leaves an old one behind. Teams, players and the solo player are kept apart.
 *
 * Setup screens work on drafts, `{ id, name }`, where `id` is the slot + 1. Games
 * keep that id on their teams, so a slot is still known after a removal or a reorder.
 */

const KEY = "gameadda:names";
const MAX_LENGTH = 24;

/** Defaults from before, still sitting in saved games. They aren't anyone's own names. */
const OLD_DEFAULTS = new Set([
  "Biryani Bandits", "Mirchi Mavericks", "Climax Kings", "Tollywood Tigers", "Gongura Gang", "Interval Bangers",
  "Coral Crew", "Blue Wave", "Sunny Side", "Mint Condition", "You",
]);

function readAll() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY));
    return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
  } catch {
    return {};
  }
}

/** @returns {(string | null)[] | null} names by slot, or null when none were ever saved */
function read(kind) {
  const list = readAll()[kind];
  return Array.isArray(list) ? list.map((n) => (typeof n === "string" && n.trim() ? n.trim().slice(0, MAX_LENGTH) : null)) : null;
}

/**
 * Remember these drafts' names. Blank and default names clear the slot; slots that
 * aren't in `drafts` keep theirs, so a removed team comes back with its name.
 *
 * @param {"teams" | "players" | "solo"} kind
 */
export function saveNames(kind, drafts, nameFor) {
  const list = read(kind) ?? [];
  for (const { id, name } of drafts) {
    const slot = id - 1;
    while (list.length <= slot) list.push(null);
    const typed = name?.trim();
    list[slot] = typed && typed !== nameFor(slot) ? typed : null;
  }
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...readAll(), [kind]: list }));
  } catch {
    // Storage may be full or unavailable (private mode). The names still work for this game.
  }
}

/**
 * The names to open a setup screen with.
 *
 * @param {"teams" | "players" | "solo"} kind
 * @param {{ from?: { id?: string | number, name: string }[], min: number, max: number, nameFor: (slot: number) => string }} options
 *   `from`: this game's last line-up, for how many there were and in what order
 * @returns {{ id: number, name: string }[]}
 */
export function namedDrafts(kind, { from, min, max, nameFor }) {
  const last = from?.length >= min ? from.slice(0, max) : null;
  const count = last?.length ?? min;
  let ids = Array.from({ length: count }, (_, i) => i + 1);
  if (last) {
    const kept = last.map((t) => Number(t.id));
    if (new Set(kept).size === count && kept.every((id) => Number.isInteger(id) && id >= 1 && id <= max)) ids = kept;
  }

  const names = read(kind);
  if (names) return ids.map((id) => ({ id, name: names[id - 1] ?? nameFor(id - 1) }));

  // Nothing saved yet: names typed into this game before names were shared still count.
  const defaults = new Set(Array.from({ length: max }, (_, i) => nameFor(i)));
  return ids.map((id, i) => {
    const old = last?.[i].name?.trim();
    return { id, name: old && !defaults.has(old) && !OLD_DEFAULTS.has(old) ? old : nameFor(id - 1) };
  });
}

/** One more draft, in the first free slot, with the name that slot had last. */
export function addDraft(kind, drafts, nameFor) {
  let id = 1;
  while (drafts.some((d) => d.id === id)) id++;
  return [...drafts, { id, name: read(kind)?.[id - 1] ?? nameFor(id - 1) }];
}

/** Drafts ready to play with: blank names become the default the box was showing. */
export const fillNames = (drafts, nameFor) => drafts.map((d) => ({ ...d, name: d.name.trim() || nameFor(d.id - 1) }));

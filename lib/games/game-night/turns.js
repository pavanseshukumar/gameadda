/**
 * How long each game of a night runs, set game by game. Most count turns per team, so
 * everyone plays the same number whatever the game calls a round. In Hot & Cold the whole
 * room chases one movie, so it counts rounds; in Fill the Film each team works down its
 * own list, and ten movies is the longest list there is.
 */

export const TURN_OPTIONS = [5, 10];
export const DEFAULT_TURNS = 5;
export const MIN_TURNS = 1;
const MAX_TURNS = 20;

const DEFAULT = { unit: "turn", label: "Turns for each team", max: MAX_TURNS };
const SPECIAL = {
  "hot-and-cold": { unit: "round", label: "Rounds", max: MAX_TURNS, shared: true },
  "fill-the-film": { unit: "movie", label: "Movies for each team", max: 10 },
};

const copyFor = (slug) => SPECIAL[slug] ?? DEFAULT;

export const turnsLabel = (slug) => copyFor(slug).label;
export const maxTurns = (slug) => copyFor(slug).max;

/** "5 turns each", "2 rounds". */
export function turnsText(slug, turns) {
  const { unit, shared } = copyFor(slug);
  return `${turns} ${unit}${turns === 1 ? "" : "s"}${shared ? "" : " each"}`;
}

export const isTurnCount = (n, max = MAX_TURNS) => Number.isInteger(n) && n >= MIN_TURNS && n <= max;

/** The night's setting for a game, or the default. `turns`: `{ [slug]: n }` */
export const turnsFor = (turns, slug) => (isTurnCount(turns?.[slug], maxTurns(slug)) ? turns[slug] : DEFAULT_TURNS);

/** Turns still to play after the one just finished. `played` and `turns` count as the game's copy above does. */
export const turnsLeft = (slug, turns, teamCount, played) => Math.max(0, turns * (copyFor(slug).shared ? 1 : teamCount) - played);

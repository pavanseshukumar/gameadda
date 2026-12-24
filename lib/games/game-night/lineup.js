import { GAMES } from "../registry";
import { MAX_TEAMS } from "../core/teams";

/**
 * Which games a night can include. Imposter needs people rather than teams, and
 * Pictionary runs on its own setup and results screens.
 */
const NOT_AT_NIGHT = new Set(["imposter", "pictionary"]);
export const NIGHT_GAMES = GAMES.filter((g) => !NOT_AT_NIGHT.has(g.slug));

/** Never suggested, only picked: Housie needs tickets, and the kids' deck is for kids. */
const NOT_SUGGESTED = new Set(["housie", "head-rush-kids"]);

/** Most teams a game takes, when that's fewer than a night can have. */
const TEAM_LIMITS = { "quick-draw": 4 };
export const teamLimit = (slug) => TEAM_LIMITS[slug] ?? MAX_TEAMS;

const randomFrom = (list) => list[Math.floor(Math.random() * list.length)];

/** A random game to add: from a shelf not in `slugs` yet when there is one, so nights mix kinds of game. */
export function suggestGame(slugs, avoid = null) {
  const shelves = new Set(NIGHT_GAMES.filter((g) => slugs.includes(g.slug)).map((g) => g.shelf));
  // Quick Draw's limit is lower than a night's, so it's only ever picked by hand.
  const free = NIGHT_GAMES.filter((g) => !slugs.includes(g.slug) && g.slug !== avoid && !NOT_SUGGESTED.has(g.slug) && teamLimit(g.slug) >= MAX_TEAMS);
  const fresh = free.filter((g) => !shelves.has(g.shelf));
  return randomFrom(fresh.length ? fresh : free).slug;
}

export function suggestLineup(count) {
  const slugs = [];
  while (slugs.length < count) slugs.push(suggestGame(slugs));
  return slugs;
}

import { GAMES } from "../registry";

/** A night is made of the movie games only: Telugu films and their songs. */
export const NIGHT_GAMES = GAMES.filter((g) => g.topic === "movies");

const randomFrom = (list) => list[Math.floor(Math.random() * list.length)];

/** A random game to add: from a shelf not in `slugs` yet when there is one, so nights mix kinds of game. */
export function suggestGame(slugs, avoid = null) {
  const shelves = new Set(NIGHT_GAMES.filter((g) => slugs.includes(g.slug)).map((g) => g.shelf));
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  const free = NIGHT_GAMES.filter((g) => !slugs.includes(g.slug) && g.slug !== avoid && !(offline && g.online));
  const fresh = free.filter((g) => !shelves.has(g.shelf));
  return randomFrom(fresh.length ? fresh : free).slug;
}

export function suggestLineup(count) {
  const slugs = [];
  while (slugs.length < count) slugs.push(suggestGame(slugs));
  return slugs;
}

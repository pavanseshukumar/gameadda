import { withStore } from "../clue-cards/store";
import { judgePlayerGuess } from "./nameGuess";
import { PLAYERS, formatCount, highScore, isAllRounder, isBowler, plural, seasonSpan, teamsLine } from "./players";

/**
 * Scorecard cards: name the IPL player from his career numbers. Three clues,
 * hardest first:
 *   1. what he is, when he played, and the numbers that matter for it
 *   2. the teams he played for, and when
 *   3. four names to pick from (`choices`)
 *
 * Two decks: "Stars", the STAR_COUNT biggest IPL careers, and everyone.
 */

const STAR_COUNT = 100;

/** How big an IPL career was: runs, wickets, awards and matches, plus a lift for players still around. */
function fame(p) {
  return p.runs / 25 + p.wickets * 1.3 + p.pom * 6 + p.matches * 0.3 + p.hundreds * 8 + (p.last >= 2024 ? 25 : 0);
}

const STARS = [...PLAYERS].sort((a, b) => fame(b) - fame(a)).slice(0, STAR_COUNT);
const starIds = new Set(STARS.map((p) => p.id));

const roleOf = (p) => (isAllRounder(p) ? "All-rounder" : isBowler(p) ? "Bowler" : "Batter");

/** Six numbers that matter for the kind of player he is: `[value, label]`. */
function stats(p) {
  const role = roleOf(p);
  const matches = [formatCount(p.matches), "matches"];
  const runs = [formatCount(p.runs), "runs"];
  const top = [highScore(p), "top score"];
  const sixes = [formatCount(p.sixes), "sixes"];
  const wickets = [formatCount(p.wickets), "wickets"];
  const best = [p.best ?? "–", "best bowling"];
  if (role === "Bowler") return [matches, wickets, best, [p.economy ?? "–", "economy"], [formatCount(p.catches), "catches"], [formatCount(p.pom), "match awards"]];
  if (role === "All-rounder") return [matches, runs, top, wickets, best, sixes];
  return [matches, runs, top, [formatCount(p.hundreds), "hundreds"], [formatCount(p.fifties), "fifties"], sixes];
}

/** A steady number from a string, so a card's names are always in the same order. */
function hash(text) {
  let h = 2166136261;
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  // Spread the last characters' effect over every bit, or similar ids sort alike.
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
}

/** The player and three believable others: the same kind of player, teammates and contemporaries first. */
function choicesFor(p) {
  const teams = new Set(p.teams.map(([team]) => team));
  const closeness = (q) => {
    const sharedTeams = q.teams.filter(([team]) => teams.has(team)).length;
    const sharedYears = Math.max(0, Math.min(p.last, q.last) - Math.max(p.first, q.first) + 1);
    return sharedTeams * 4 + sharedYears;
  };
  const others = (starIds.has(p.id) ? STARS : PLAYERS)
    .filter((q) => q.id !== p.id && q.name !== p.name && roleOf(q) === roleOf(p))
    .sort((a, b) => closeness(b) - closeness(a) || hash(p.id + a.id) - hash(p.id + b.id))
    .slice(0, 3);
  return [p, ...others].sort((a, b) => hash(p.id + a.id) - hash(p.id + b.id)).map((q) => q.name);
}

function cardOf(p) {
  return {
    id: p.id,
    answer: p.name,
    movie: `${plural(p.seasons, "season")} · ${p.teams.map(([team]) => team).join(", ")}`,
    clues: [
      { title: `${roleOf(p)} · IPL ${seasonSpan(p)}`, stats: stats(p) },
      `Played for ${teamsLine(p)}`,
      "It’s one of the four names below",
    ],
    choices: choicesFor(p),
  };
}

/** @type {import("../clue-cards/engine").ClueCard[]} */
export const SCORECARD_CARDS = PLAYERS.map(cardOf);

export const scorecard = withStore("gameadda:scorecard", SCORECARD_CARDS, {
  judgeGuess: judgePlayerGuess,
  decks: [
    { value: "stars", label: "Stars", ids: STARS.map((p) => p.id) },
    { value: "all", label: `All ${PLAYERS.length}`, ids: PLAYERS.map((p) => p.id) },
  ],
});

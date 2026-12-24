import { withStore } from "../clue-cards/store";
import { PLAYERS, formatCount, highScore, isAllRounder, isBowler, plural, seasonSpan, teamsLine } from "./players";

/**
 * Scorecard cards: name the IPL player from his career numbers. Three clues,
 * hardest first:
 *   1. the career line: matches, runs, wickets, catches
 *   2. the seasons and his best: top score and big hitting, or best bowling
 *   3. the teams he played for, and when
 */

function highlights(p) {
  const batting = [`top score ${highScore(p)}`];
  if (p.hundreds) batting.push(plural(p.hundreds, "hundred"));
  if (p.fifties) batting.push(plural(p.fifties, "fifty", "fifties"));
  if (p.sixes) batting.push(plural(p.sixes, "six", "sixes"));
  const bowling = p.best ? [`best bowling ${p.best}`, ...(p.economy ? [`economy ${p.economy}`] : [])] : [];
  const parts = isAllRounder(p) ? [batting[0], ...bowling] : isBowler(p) ? bowling : batting;
  if (p.pom) parts.push(plural(p.pom, "Player of the Match award"));
  return `IPL ${seasonSpan(p)} · ${parts.join(" · ")}`;
}

function cardOf(p) {
  const line = [plural(p.matches, "match", "matches"), `${formatCount(p.runs)} runs`, plural(p.wickets, "wicket"), plural(p.catches, "catch", "catches")];
  return {
    id: p.id,
    answer: p.name,
    movie: `${plural(p.seasons, "season")} · ${p.teams.map(([team]) => team).join(", ")}`,
    clues: [line.join(" · "), highlights(p), `Played for ${teamsLine(p)}`],
  };
}

/** @type {import("../clue-cards/engine").ClueCard[]} */
export const SCORECARD_CARDS = PLAYERS.map(cardOf);

export const scorecard = withStore("gameadda:scorecard", SCORECARD_CARDS);

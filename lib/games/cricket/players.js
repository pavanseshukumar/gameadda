import DATA from "./ipl-players.json";

/**
 * IPL players and their career stats, from Cricsheet's ball-by-ball data of every
 * IPL match (scripts/fetch-cricsheet.mjs writes ipl-players.json; `npm run cricket`
 * refreshes it after a season). Players with 30+ IPL matches.
 *
 * Data: Cricsheet (https://cricsheet.org), Open Data Commons Attribution License.
 *
 * @typedef {Object} IplPlayer
 * @property {string} id         Cricsheet's register id
 * @property {string} name       as fans say it ("Virat Kohli", "MS Dhoni")
 * @property {number} first      first and last IPL season
 * @property {number} last
 * @property {number} seasons
 * @property {number} matches
 * @property {[string, string][]} teams  franchise and its seasons ("2008–15, 2018–25"), in order
 * @property {number} runs
 * @property {number} hs         highest score (`hsNotOut` when unbeaten)
 * @property {number} fifties
 * @property {number} hundreds
 * @property {number} fours
 * @property {number} sixes
 * @property {number} wickets
 * @property {string} [best]     best bowling, "5/10"
 * @property {number} [economy]
 * @property {number} [strikeRate]
 * @property {number} catches
 * @property {number} pom        Player of the Match awards
 */

/** @type {IplPlayer[]} */
export const PLAYERS = DATA.players;
export const MATCH_COUNT = DATA.matches;
export const LAST_MATCH = DATA.lastMatch;
export const CREDIT = `IPL stats from Cricsheet (cricsheet.org), ${DATA.matches.toLocaleString("en-IN")} matches to ${DATA.lastMatch.slice(0, 4)}.`;

const byId = new Map(PLAYERS.map((p) => [p.id, p]));
export const getPlayer = (id) => byId.get(id) ?? null;

export const formatCount = (n) => Number(n).toLocaleString("en-IN");
export const plural = (n, one, many = `${one}s`) => `${formatCount(n)} ${n === 1 ? one : many}`;
export const highScore = (p) => `${p.hs}${p.hsNotOut ? "*" : ""}`;
export const seasonSpan = (p) => (p.first === p.last ? `${p.first}` : `${p.first}–${p.last}`);
export const teamsLine = (p) => p.teams.map(([team, years]) => `${team} (${years})`).join(" · ");

/** Mostly a bowler: wickets count for more than runs. */
export const isBowler = (p) => p.wickets * 20 > p.runs;
/** Does both: 1,000+ runs and 50+ wickets. */
export const isAllRounder = (p) => p.runs >= 1000 && p.wickets >= 50;

/** How big an IPL career was: runs, wickets, awards and matches, plus a lift for players still around. */
export function fame(p) {
  return p.runs / 25 + p.wickets * 1.3 + p.pom * 6 + p.matches * 0.3 + p.hundreds * 8 + (p.last >= 2024 ? 25 : 0);
}

/** Who kept wicket for much of his IPL career. Added by hand: the snapshot has no stumpings. */
const KEEPERS = new Set([
  "MS Dhoni", "Dinesh Karthik", "Rishabh Pant", "Sanju Samson", "KL Rahul", "Quinton de Kock", "Wriddhiman Saha", "Ishan Kishan",
  "Jos Buttler", "Parthiv Patel", "Adam Gilchrist", "Naman Ojha", "Kumar Sangakkara", "Jonny Bairstow", "Nicholas Pooran",
  "Heinrich Klaasen", "Jitesh Sharma", "Dhruv Jurel", "Prabhsimran Singh", "Philip Salt", "Manvinder Bisla", "Shreevats Goswami",
  "Aditya Tare", "Mark Boucher", "Sam Billings", "Abishek Porel", "Brendon McCullum", "Robin Uthappa",
]);

/** All-rounders whose numbers alone say bowler or batter. */
const ALL_ROUNDERS = new Set(["Chris Morris", "Jason Holder", "James Faulkner", "Marco Jansen", "Wanindu Hasaranga", "Rajat Bhatia", "Vijay Shankar"]);

/** What fans would call him. Per match, so a short career like Moeen Ali's still counts as an all-rounder's. */
export function positionOf(p) {
  if (KEEPERS.has(p.name)) return "Wicketkeeper-batter";
  if (ALL_ROUNDERS.has(p.name) || isAllRounder(p) || (p.runs / p.matches >= 9 && p.wickets / p.matches >= 0.2)) return "All-rounder";
  return isBowler(p) ? "Bowler" : "Batter";
}

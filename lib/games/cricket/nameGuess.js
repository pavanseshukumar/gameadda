import { allowedTypos, editDistance, phoneticKey, titleKey } from "../core/movieTitles";
import { PLAYERS } from "./players";

/**
 * Judging a typed player name. A surname or first name is enough when only one player
 * has it ("Kohli", "Hardik"); "Sharma" asks which one. Spelling is forgiving, but the
 * guess always goes to the player it's closest to: "Mohit Sharma" is one letter from
 * "Rohit Sharma" and must not count for him.
 */

/** Names fans use that aren't in the stats' own name (keyed by that name). */
const NICKNAMES = {
  "MS Dhoni": ["Mahendra Singh Dhoni", "MSD", "Mahi"],
  "AB de Villiers": ["ABD"],
  "Suryakumar Yadav": ["SKY", "Surya"],
  "Ravi Ashwin": ["Ravichandran Ashwin"],
  "Ravindra Jadeja": ["Jaddu"],
  "Bhuvneshwar Kumar": ["Bhuvi"],
  "Dinesh Karthik": ["DK"],
  "Yuvraj Singh": ["Yuvi"],
  "KL Rahul": ["Lokesh Rahul"],
  "Philip Salt": ["Phil Salt"],
  "SN Khan": ["Sarfaraz Khan", "Sarfaraz"],
};

/** "AB de Villiers" → the whole name, the first name, and every ending: "de Villiers", "Villiers". */
function spellings(player) {
  const words = player.name.split(/\s+/);
  return [player.name, words[0], ...words.slice(1).map((_, i) => words.slice(i + 1).join(" ")), ...(NICKNAMES[player.name] ?? [])];
}

const ENTRIES = PLAYERS.map((player) => {
  const names = spellings(player);
  const words = player.name.split(/\s+/);
  // Initials ("V Kohli", "RG Sharma") have to be exact: one letter off is someone else.
  const initials = [player.scorecard, `${words[0][0]} ${words.slice(1).join(" ")}`];
  return {
    id: player.id,
    exact: new Set([...names, ...initials].map(titleKey)),
    loose: [...new Set(names.map(phoneticKey))].filter((key) => key.length >= 3),
  };
});

/** Ids of the players a typed name could mean: exact spelling first, then sound, then typos. */
export function playersNamed(text) {
  const plain = titleKey(text);
  if (plain.length < 2) return [];
  const exact = ENTRIES.filter((e) => e.exact.has(plain));
  if (exact.length) return exact.map((e) => e.id);

  const typed = phoneticKey(text);
  let best = Infinity;
  let ids = [];
  for (const { id, loose } of ENTRIES) {
    const distance = Math.min(
      ...loose.map((key) => {
        const d = editDistance(typed, key);
        return d <= allowedTypos(Math.min(typed.length, key.length)) ? d : Infinity;
      }),
    );
    if (distance === Infinity || distance > best) continue;
    if (distance < best) ids = [];
    best = distance;
    ids.push(id);
  }
  return ids;
}

/**
 * "unclear" when the name fits several players, whether or not the answer is one of
 * them, so asking "which one?" gives nothing away.
 *
 * @returns {"right" | "wrong" | "unclear"}
 */
export function judgePlayerGuess(card, text) {
  const ids = playersNamed(text);
  if (ids.length > 1) return "unclear";
  return ids[0] === card.id ? "right" : "wrong";
}

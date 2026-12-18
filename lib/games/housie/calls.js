/**
 * Housie calls and prizes. Players keep their own tickets (paper, or any
 * ticket app); this screen only calls the numbers and records who won what.
 */

export const MAX_NUMBER = 90;

/** The prizes, in the order they're usually won. */
export const PRIZES = Object.freeze([
  { key: "earlyFive", label: "Early Five", note: "Any 5 numbers", points: 10 },
  { key: "topLine", label: "Top Line", note: "All of the top row", points: 15 },
  { key: "middleLine", label: "Middle Line", note: "All of the middle row", points: 15 },
  { key: "bottomLine", label: "Bottom Line", note: "All of the bottom row", points: 15 },
  { key: "corners", label: "Four Corners", note: "First and last of the top and bottom rows", points: 15 },
  { key: "fullHouse", label: "Full House", note: "All 15 numbers", points: 30 },
]);
export const PRIZE_KEYS = PRIZES.map((p) => p.key);
export const prizeInfo = (key) => PRIZES.find((p) => p.key === key) ?? null;

/** Spoken name for a number: "Two little ducks, twenty-two". */
const NICKNAMES = {
  1: "Kelly's eye",
  2: "One little duck",
  3: "Cup of tea",
  4: "Knock at the door",
  5: "Man alive",
  7: "Lucky seven",
  8: "Garden gate",
  9: "Doctor's orders",
  10: "Big fat hen",
  11: "Legs eleven",
  12: "One dozen",
  13: "Unlucky for some",
  16: "Sweet sixteen",
  18: "Coming of age",
  21: "Key of the door",
  22: "Two little ducks",
  25: "Quarter century",
  33: "All the threes",
  44: "All the fours",
  45: "Halfway there",
  50: "Half century",
  55: "All the fives",
  66: "Clickety click",
  69: "Either way up",
  75: "Diamond jubilee",
  77: "Two little crutches",
  88: "Two fat ladies",
  89: "Nearly there",
  90: "Top of the house",
};

const ONES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const TEENS = ["ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

export function numberWords(n) {
  if (n < 10) return ONES[n];
  if (n < 20) return TEENS[n - 10];
  return TENS[Math.floor(n / 10)] + (n % 10 ? `-${ONES[n % 10]}` : "");
}

/** The call for `n`: its nickname, if it has one, and how it's read out. */
export function callFor(n) {
  const nickname = NICKNAMES[n] ?? null;
  const digits = n < 10 ? `single number ${ONES[n]}` : `${ONES[Math.floor(n / 10)]} ${ONES[n % 10] || "zero"}`;
  const spoken = nickname ? `${nickname}, ${numberWords(n)}` : `${digits}, ${numberWords(n)}`;
  return { nickname, spoken };
}

/**
 * Housie tickets, built from a game seed and a ticket number, so any device can
 * redraw the same ticket from a link (`/games/housie/ticket?s=SEED&t=1,2`) and
 * the caller's screen can check a claim without anyone typing numbers in.
 *
 * A ticket is 3 rows × 9 columns with 15 numbers: 5 in each row, 1–3 in each
 * column. Column 1 holds 1–9, column 2 holds 10–19, … column 9 holds 80–90, and
 * each column reads smallest to largest top to bottom.
 */

export const ROWS = 3;
export const COLS = 9;
export const PER_ROW = 5;
export const MAX_NUMBER = 90;

/** Small, fast, seeded PRNG (mulberry32): the same seed gives the same sequence. */
export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function columnRange(col) {
  if (col === 0) return [1, 9];
  if (col === COLS - 1) return [80, 90];
  return [col * 10, col * 10 + 9];
}

function shuffle(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Which cells hold numbers: a 3×9 grid of booleans, 5 per row, every column used. */
function layout(random) {
  for (;;) {
    // 15 numbers over 9 columns: each column gets one, six more spread out (max 3).
    const counts = Array(COLS).fill(1);
    let extra = ROWS * PER_ROW - COLS;
    while (extra > 0) {
      const col = Math.floor(random() * COLS);
      if (counts[col] < ROWS) {
        counts[col]++;
        extra--;
      }
    }
    // Place the fullest columns first, each in the rows with the most room left.
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill(false));
    const room = Array(ROWS).fill(PER_ROW);
    const order = shuffle([...Array(COLS).keys()], random).sort((a, b) => counts[b] - counts[a]);
    let ok = true;
    for (const col of order) {
      const rows = shuffle([...Array(ROWS).keys()], random)
        .sort((a, b) => room[b] - room[a])
        .slice(0, counts[col]);
      if (rows.some((r) => room[r] === 0)) {
        ok = false;
        break;
      }
      for (const r of rows) {
        grid[r][col] = true;
        room[r]--;
      }
    }
    if (ok && room.every((r) => r === 0)) return grid;
  }
}

/** Mix a game seed and a ticket number into one 32-bit seed. */
function ticketSeed(seed, ticketNo) {
  let h = (seed ^ Math.imul(ticketNo + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * The ticket for `ticketNo` in the game seeded with `seed`: 3 rows of 9 cells,
 * each a number or null.
 *
 * @returns {(number | null)[][]}
 */
export function makeTicket(seed, ticketNo) {
  const random = seededRandom(ticketSeed(seed, ticketNo));
  const grid = layout(random);
  const ticket = grid.map((row) => row.map(() => null));
  for (let col = 0; col < COLS; col++) {
    const rows = grid.map((row, r) => (row[col] ? r : -1)).filter((r) => r >= 0);
    const [lo, hi] = columnRange(col);
    const pool = Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
    const picks = shuffle(pool, random).slice(0, rows.length).sort((a, b) => a - b);
    rows.forEach((r, i) => {
      ticket[r][col] = picks[i];
    });
  }
  return ticket;
}

export const rowNumbers = (ticket, r) => ticket[r].filter((n) => n !== null);
export const ticketNumbers = (ticket) => ticket.flat().filter((n) => n !== null);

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

/** The numbers a prize needs on this ticket (for Early Five: any 5 of all 15). */
function prizeCells(ticket, key) {
  switch (key) {
    case "topLine":
      return rowNumbers(ticket, 0);
    case "middleLine":
      return rowNumbers(ticket, 1);
    case "bottomLine":
      return rowNumbers(ticket, 2);
    case "corners": {
      const top = rowNumbers(ticket, 0);
      const bottom = rowNumbers(ticket, 2);
      return [top[0], top.at(-1), bottom[0], bottom.at(-1)];
    }
    default:
      return ticketNumbers(ticket);
  }
}

/** True when `ticket` wins prize `key` with the numbers called so far. */
export function hasPrize(ticket, key, called) {
  const calledSet = called instanceof Set ? called : new Set(called);
  const cells = prizeCells(ticket, key);
  const hits = cells.filter((n) => calledSet.has(n)).length;
  return key === "earlyFive" ? hits >= 5 : hits === cells.length;
}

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

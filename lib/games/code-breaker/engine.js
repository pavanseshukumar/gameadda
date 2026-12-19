/**
 * Code Breaker — pure game engine. Crack the phone's secret colour code.
 *
 * The phone picks a secret code of coloured pegs. Each guess gets two clues:
 * how many pegs are the right colour in the right spot ("exact"), and how many
 * more are the right colour in the wrong spot ("near"). Everyone sees every guess.
 *
 * Two ways to play:
 *   team  everyone works together; crack it within the guess limit to win the round
 *   race  players take turns guessing on the same board; whoever cracks it wins the round
 *
 *   setup ──START_GAME──▶ play ──GUESS…──▶ reveal (cracked, out of guesses, or given up) ──NEXT_ROUND──▶ play … ▶ finished
 *
 * Randomness comes in on actions (`random`), never from inside.
 */

import { createRandom } from "../core/shuffle";

export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 8;
export const PLAYER_COLORS = ["#ef4444", "#3b82f6", "#f59e0b", "#10b981", "#8b5cf6", "#ec4899", "#06b6d4", "#f97316"];
export const playerColor = (i) => PLAYER_COLORS[i % PLAYER_COLORS.length];
export const defaultPlayerName = (i) => `Player ${i + 1}`;

/** The peg colours (with a symbol each, so colour isn't the only clue). */
export const PEGS = [
  { color: "#ef4444", symbol: "●", name: "red" },
  { color: "#3b82f6", symbol: "▲", name: "blue" },
  { color: "#eab308", symbol: "■", name: "yellow" },
  { color: "#22c55e", symbol: "◆", name: "green" },
  { color: "#a855f7", symbol: "★", name: "purple" },
  { color: "#f97316", symbol: "♥", name: "orange" },
  { color: "#f1f5f9", symbol: "✚", name: "white" },
  { color: "#334155", symbol: "☾", name: "black" },
];

export const LEVELS = Object.freeze({
  easy: { label: "Easy", length: 4, colors: 6, repeats: false, limit: 10 },
  normal: { label: "Normal", length: 4, colors: 6, repeats: true, limit: 10 },
  hard: { label: "Hard", length: 5, colors: 8, repeats: true, limit: 12 },
});
export const MODES = ["team", "race"];
export const ROUND_OPTIONS = [1, 3, 5];
export const DEFAULT_SETTINGS = Object.freeze({ mode: "team", level: "normal", rounds: 3 });

export const PHASES = Object.freeze({ SETUP: "setup", PLAY: "play", REVEAL: "reveal", FINISHED: "finished" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  GUESS: "GUESS",
  GIVE_UP: "GIVE_UP",
  NEXT_ROUND: "NEXT_ROUND",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    /** `{ id, name, color, wins, guesses }`: wins are cracks (race), guesses made. */
    players: [],
    settings: { ...DEFAULT_SETTINGS },
    round: 0,
    /** The secret: peg indexes into PEGS. */
    code: [],
    /** This round's board: `{ playerId, pegs, exact, near }`, oldest first. */
    guesses: [],
    /** Whose guess it is (race). */
    turnIndex: 0,
    /** Finished rounds: `{ code, cracked, crackerId, used }`. */
    history: [],
    winnerId: null,
    lastEvent: null,
  };
}

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

function randomOf(action) {
  return typeof action.random === "number" && action.random >= 0 && action.random < 1 ? action.random : 0;
}

export const levelOf = (settings) => LEVELS[settings.level] ?? LEVELS.normal;
export const selectPlayer = (state, id) => state.players.find((p) => p.id === id) ?? null;
export const selectTurnPlayer = (state) => (state.settings.mode === "race" ? state.players[state.turnIndex] ?? null : null);
export const selectLastRound = (state) => state.history[state.history.length - 1] ?? null;
export const guessesLeft = (state) => levelOf(state.settings).limit - state.guesses.length;

/** The two clues for a guess: right colour right spot, and right colour wrong spot. */
export function score(code, guess) {
  let exact = 0;
  const codeLeft = {};
  const guessLeft = {};
  code.forEach((c, i) => {
    if (guess[i] === c) exact += 1;
    else {
      codeLeft[c] = (codeLeft[c] ?? 0) + 1;
      guessLeft[guess[i]] = (guessLeft[guess[i]] ?? 0) + 1;
    }
  });
  let near = 0;
  for (const k of Object.keys(guessLeft)) near += Math.min(guessLeft[k], codeLeft[k] ?? 0);
  return { exact, near };
}

/**
 * What each peg of a guess earned, spot by spot: "exact" (right colour, right
 * spot), "near" (in the code, but somewhere else) or "none". Exact spots are
 * settled first, then near marks go left to right while that colour is still
 * unaccounted for, so the marks always add up to `score`.
 */
export function marks(code, guess) {
  const left = {};
  const out = guess.map((g, i) => {
    if (g === code[i]) return "exact";
    left[code[i]] = (left[code[i]] ?? 0) + 1;
    return null;
  });
  return out.map((m, i) => {
    if (m) return m;
    const g = guess[i];
    if (left[g] > 0) {
      left[g] -= 1;
      return "near";
    }
    return "none";
  });
}

function makeCode(level, random) {
  const rand = createRandom(random);
  const pool = Array.from({ length: level.colors }, (_, i) => i);
  const code = [];
  for (let i = 0; i < level.length; i++) {
    const options = level.repeats ? pool : pool.filter((c) => !code.includes(c));
    code.push(options[Math.floor(rand() * options.length)]);
  }
  return code;
}

/** Race: by cracks, then fewest guesses. Team play has no standings (everyone shares the result). */
export function selectStandings(state) {
  return state.players
    .map((p, i) => ({ p, i }))
    .sort((x, y) => y.p.wins - x.p.wins || x.p.guesses - y.p.guesses || x.i - y.i)
    .map(({ p }) => p);
}

function reveal(state, cracked, crackerId) {
  const entry = { code: state.code, cracked, crackerId, used: state.guesses.length };
  const players = cracked && crackerId ? state.players.map((p) => (p.id === crackerId ? { ...p, wins: p.wins + 1 } : p)) : state.players;
  return { ...state, players, phase: PHASES.REVEAL, history: [...state.history, entry], lastEvent: makeEvent(state, { type: cracked ? "cracked" : "failed" }) };
}

function finish(state) {
  let winnerId = null;
  if (state.settings.mode === "race") {
    const [first, second] = selectStandings(state);
    if (first && first.wins > 0 && (first.wins !== second?.wins || first.guesses !== second?.guesses)) winnerId = first.id;
  }
  return { ...state, phase: PHASES.FINISHED, winnerId, lastEvent: makeEvent(state, { type: "finished" }) };
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const s = action.settings ?? {};
      const players = (action.players ?? []).slice(0, MAX_PLAYERS).map((draft, index) => ({
        id: String(draft.id),
        name: draft.name?.trim() || defaultPlayerName(index),
        color: playerColor(index),
        wins: 0,
        guesses: 0,
      }));
      if (players.length < MIN_PLAYERS) return state;
      const settings = {
        // Racing needs someone to race.
        mode: players.length > 1 && MODES.includes(s.mode) ? s.mode : "team",
        level: LEVELS[s.level] ? s.level : DEFAULT_SETTINGS.level,
        rounds: ROUND_OPTIONS.includes(s.rounds) ? s.rounds : DEFAULT_SETTINGS.rounds,
      };
      return {
        ...createInitialState(),
        phase: PHASES.PLAY,
        players,
        settings,
        round: 1,
        code: makeCode(levelOf(settings), randomOf(action)),
        lastEvent: makeEvent(state, { type: "start" }),
      };
    }

    case ACTIONS.GUESS: {
      if (state.phase !== PHASES.PLAY) return state;
      const level = levelOf(state.settings);
      const pegs = action.pegs;
      if (!Array.isArray(pegs) || pegs.length !== level.length || pegs.some((p) => !Number.isInteger(p) || p < 0 || p >= level.colors)) return state;
      const guesser = selectTurnPlayer(state);
      const { exact, near } = score(state.code, pegs);
      const guesses = [...state.guesses, { playerId: guesser?.id ?? null, pegs, exact, near }];
      const players = guesser ? state.players.map((p) => (p.id === guesser.id ? { ...p, guesses: p.guesses + 1 } : p)) : state.players;
      const next = { ...state, guesses, players };
      if (exact === level.length) return reveal(next, true, guesser?.id ?? null);
      if (guesses.length >= level.limit) return reveal(next, false, null);
      return {
        ...next,
        turnIndex: guesser ? (state.turnIndex + 1) % state.players.length : state.turnIndex,
        lastEvent: makeEvent(state, { type: "guess", exact, near }),
      };
    }

    case ACTIONS.GIVE_UP: {
      if (state.phase !== PHASES.PLAY) return state;
      return reveal(state, false, null);
    }

    case ACTIONS.NEXT_ROUND: {
      if (state.phase !== PHASES.REVEAL) return state;
      if (state.round >= state.settings.rounds) return finish(state);
      const round = state.round + 1;
      return {
        ...state,
        phase: PHASES.PLAY,
        round,
        code: makeCode(levelOf(state.settings), randomOf(action)),
        guesses: [],
        // A different player opens each round.
        turnIndex: (round - 1) % state.players.length,
        lastEvent: makeEvent(state, { type: "round", round }),
      };
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.PLAY && state.phase !== PHASES.REVEAL) return state;
      return finish(state);
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), players: state.players.map((p) => ({ ...p, wins: 0, guesses: 0 })), settings: state.settings };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  return { ...createInitialState(), ...saved, settings: { ...DEFAULT_SETTINGS, ...saved.settings } };
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.players) || !Array.isArray(state.guesses) || !Array.isArray(state.code)) return false;
  if (state.phase === PHASES.PLAY && state.code.length !== levelOf(state.settings ?? {}).length) return false;
  return true;
}

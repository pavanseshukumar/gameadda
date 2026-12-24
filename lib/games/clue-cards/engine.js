/**
 * Clue Cards — one pure engine for the "three clues, say it out loud" games
 * (Song Story and Meme Dialogue). Each game passes in its own deck.
 *
 * Every team plays ONE card per round, always in the same order (Team 1, Team 2, …,
 * then round 2 starts again with Team 1). A card has three clues, shown one at a
 * time. The team says its answer out loud, taps Show answer, and the host marks it
 * Got it or Missed (an honour system: no spelling fights over Telugu lines). The
 * fewer clues it took, the more it's worth: CLUE_POINTS[clues shown − 1].
 * Running out of time shows the answer and counts as a miss.
 *
 * Purity: anything random or time-based comes in on the action
 * (`seed: Math.random()`, `now: Date.now()`).
 *
 *   ready ──START_TURN──▶ playing ──(MORE_CLUE…)── SHOW_ANSWER ──▶ judging ──JUDGE──▶ result ──NEXT_TURN──▶ ready
 *                            └──────────────TIME_UP──────────────────────────────────▶ result (missed)
 *
 * A card may carry `choices`: names to pick from once the last clue is showing. A tap
 * on one shows the answer and judges it in one go.
 *
 * A game with a `judgeGuess` is typed instead of said (Scorecard): GUESS goes straight to
 * the result when it's right, a wrong one costs nothing but time, and GIVE_UP is a miss.
 *
 * @typedef {string | { title: string, stats: [string | number, string][] }} Clue  a line, or a few numbers with labels
 * @typedef {{ id: string, answer: string, movie: string, year?: number, clues: [Clue, Clue, Clue], choices?: string[] }} ClueCard
 * @typedef {{ value: string, label: string, ids: string[] }} ClueDeck
 */

import { addScore, buildTeams, nextTeamIndex } from "../core/teams";
import { drawWithoutRepeat } from "../core/random";
import { pickSeconds } from "../core/turnTime";

/** Worth when solved with 1, 2 or 3 clues showing. */
export const CLUE_POINTS = [100, 70, 40];
/** Wrong guesses kept on screen in a typed game. */
const MAX_GUESSES_KEPT = 12;
/** Seconds per card. 0 = no timer. */
export const TURN_SECONDS_OPTIONS = [0, 30, 45, 60];
export const DEFAULT_TURN_SECONDS = 45;
const TIME_GRACE_MS = 300;

export const PHASES = Object.freeze({
  SETUP: "setup",
  READY: "ready",
  PLAYING: "playing",
  JUDGING: "judging",
  RESULT: "result",
  FINISHED: "finished",
});

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  START_TURN: "START_TURN",
  MORE_CLUE: "MORE_CLUE",
  SHOW_ANSWER: "SHOW_ANSWER",
  GUESS: "GUESS",
  GIVE_UP: "GIVE_UP",
  JUDGE: "JUDGE",
  TIME_UP: "TIME_UP",
  SKIP_CARD: "SKIP_CARD",
  NEXT_TURN: "NEXT_TURN",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export const pointsFor = (cluesShown) => CLUE_POINTS[Math.min(CLUE_POINTS.length, Math.max(1, cluesShown)) - 1];

/**
 * Build the engine for one set of cards.
 *
 * @param {ClueCard[]} cards
 * @param {{
 *   decks?: ClueDeck[],   smaller or larger sets to choose from at setup (the first is the default)
 *   judgeGuess?: (card: ClueCard, text: string) => "right" | "wrong" | "unclear",
 *                         makes it a typed game; "unclear" asks for more of the name
 * }} [options]
 */
export function createClueGame(cards, { decks = [], judgeGuess = null } = {}) {
  const allIds = cards.map((c) => c.id);
  const pickDeck = (value) => decks.find((d) => d.value === value) ?? decks[0] ?? null;
  const byId = new Map(cards.map((c) => [c.id, c]));

  function createInitialState() {
    return {
      phase: PHASES.SETUP,
      teams: [],
      settings: { turnSeconds: DEFAULT_TURN_SECONDS, deck: pickDeck()?.value ?? null },
      round: 0,
      /** How many teams have played this round (0 … teams − 1). */
      turnInRound: 0,
      activeTeamIndex: 0,
      cardId: null,
      usedIds: [],
      cluesShown: 1,
      /** Wrong guesses on this card, oldest first (typed games). */
      guesses: [],
      /** Turn clock: `endsAt` while running (null when untimed or not started). */
      endsAt: null,
      /** `{ teamId, cardId, outcome: "got"|"missed"|"timeout", cluesShown, points }` */
      result: null,
      /** This round's results by team id. */
      roundResults: {},
      lastEvent: null,
    };
  }

  const makeEvent = (state, event) => ({ seq: (state.lastEvent?.seq ?? 0) + 1, ...event });

  function deal(state, teamIndex, seed) {
    const ids = pickDeck(state.settings.deck)?.ids ?? allIds;
    const draw = drawWithoutRepeat(ids, state.usedIds, seed, state.cardId);
    return {
      ...state,
      phase: PHASES.READY,
      activeTeamIndex: teamIndex,
      cardId: draw.id,
      usedIds: draw.usedIds,
      cluesShown: 1,
      guesses: [],
      endsAt: null,
      result: null,
      lastEvent: draw.recycled ? makeEvent(state, { type: "recycled" }) : null,
    };
  }

  function finishCard(state, outcome) {
    const team = state.teams[state.activeTeamIndex];
    const points = outcome === "got" ? pointsFor(state.cluesShown) : 0;
    const result = { teamId: team.id, cardId: state.cardId, outcome, cluesShown: state.cluesShown, points };
    return {
      ...state,
      teams: points ? addScore(state.teams, team.id, points) : state.teams,
      phase: PHASES.RESULT,
      endsAt: null,
      result,
      roundResults: { ...state.roundResults, [team.id]: result },
      lastEvent: makeEvent(state, { type: outcome, teamId: team.id, points }),
    };
  }

  function reducer(state, action) {
    switch (action.type) {
      case ACTIONS.START_GAME: {
        if (state.phase !== PHASES.SETUP) return state;
        const teams = buildTeams(action.teams ?? []);
        if (teams.length < 1) return state;
        const turnSeconds = pickSeconds(action.settings?.turnSeconds, TURN_SECONDS_OPTIONS, DEFAULT_TURN_SECONDS);
        const deck = pickDeck(action.settings?.deck)?.value ?? null;
        return deal({ ...state, teams, settings: { turnSeconds, deck }, round: 1, turnInRound: 0, roundResults: {} }, 0, action.seed ?? 0);
      }

      case ACTIONS.START_TURN: {
        if (state.phase !== PHASES.READY) return state;
        const seconds = state.settings.turnSeconds;
        return {
          ...state,
          phase: PHASES.PLAYING,
          endsAt: seconds ? (action.now ?? 0) + seconds * 1000 : null,
          lastEvent: makeEvent(state, { type: "turn-start" }),
        };
      }

      case ACTIONS.MORE_CLUE: {
        if (state.phase !== PHASES.PLAYING || state.cluesShown >= CLUE_POINTS.length) return state;
        return { ...state, cluesShown: state.cluesShown + 1, lastEvent: makeEvent(state, { type: "clue", cluesShown: state.cluesShown + 1 }) };
      }

      case ACTIONS.SHOW_ANSWER: {
        // The team has said its answer out loud: stop the clock and show it.
        if (state.phase !== PHASES.PLAYING) return state;
        return { ...state, phase: PHASES.JUDGING, endsAt: null, lastEvent: makeEvent(state, { type: "answer" }) };
      }

      case ACTIONS.GUESS: {
        if (!judgeGuess || state.phase !== PHASES.PLAYING) return state;
        if (state.endsAt != null && (action.now ?? 0) > state.endsAt + TIME_GRACE_MS) return state;
        const text = String(action.text ?? "").trim().slice(0, 60);
        if (!text) return state;
        const verdict = judgeGuess(byId.get(state.cardId), text);
        if (verdict === "right") return finishCard(state, "got");
        const lastEvent = makeEvent(state, { type: verdict, guess: text });
        if (verdict === "unclear") return { ...state, lastEvent };
        return { ...state, guesses: [...state.guesses, text].slice(-MAX_GUESSES_KEPT), lastEvent };
      }

      case ACTIONS.GIVE_UP: {
        if (!judgeGuess || state.phase !== PHASES.PLAYING) return state;
        return finishCard(state, "missed");
      }

      case ACTIONS.JUDGE: {
        if (state.phase !== PHASES.JUDGING) return state;
        return finishCard(state, action.got ? "got" : "missed");
      }

      case ACTIONS.TIME_UP: {
        if (state.phase !== PHASES.PLAYING || state.endsAt == null || (action.now ?? 0) < state.endsAt - TIME_GRACE_MS) return state;
        return finishCard(state, "timeout");
      }

      case ACTIONS.SKIP_CARD: {
        // Swap the card before the turn starts (a dud, or someone already knows it).
        if (state.phase !== PHASES.READY) return state;
        return deal(state, state.activeTeamIndex, action.seed ?? 0);
      }

      case ACTIONS.NEXT_TURN: {
        if (state.phase !== PHASES.RESULT) return state;
        const played = state.turnInRound + 1;
        const nextTeam = nextTeamIndex(state.activeTeamIndex, state.teams.length);
        if (played < state.teams.length) return deal({ ...state, turnInRound: played }, nextTeam, action.seed ?? 0);
        // A new round carries on from the next team, so nobody ever plays twice in a row.
        return deal({ ...state, round: state.round + 1, turnInRound: 0, roundResults: {} }, nextTeam, action.seed ?? 0);
      }

      case ACTIONS.END_GAME: {
        if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
        return { ...state, phase: PHASES.FINISHED, endsAt: null, lastEvent: null };
      }

      case ACTIONS.NEW_GAME: {
        return { ...createInitialState(), teams: state.teams.map((t) => ({ ...t, score: 0 })), settings: state.settings, usedIds: state.usedIds };
      }

      default:
        return state;
    }
  }

  /** On load: a running clock can't be trusted across a reload, so the card waits to start again. */
  function migrateState(saved) {
    if (!saved || typeof saved !== "object") return saved;
    const state = { ...createInitialState(), ...saved };
    state.settings = { ...state.settings, deck: pickDeck(saved.settings?.deck)?.value ?? null };
    if (state.phase === PHASES.PLAYING) return { ...state, phase: PHASES.READY, endsAt: null, cluesShown: 1, guesses: [] };
    return state;
  }

  function isValidState(state) {
    if (!state || typeof state !== "object" || !Object.values(PHASES).includes(state.phase)) return false;
    if (!Array.isArray(state.teams) || !Array.isArray(state.usedIds)) return false;
    if (state.phase !== PHASES.SETUP && state.phase !== PHASES.FINISHED) {
      if (state.teams.length < 1 || !byId.has(state.cardId) || state.activeTeamIndex >= state.teams.length) return false;
    }
    return true;
  }

  return {
    reducer,
    createInitialState,
    migrateState,
    isValidState,
    cardCount: cards.length,
    decks,
    /** Answers are typed, not said out loud. */
    typed: Boolean(judgeGuess),
    /** @returns {ClueCard | null} */
    selectCard: (state) => byId.get(state.cardId) ?? null,
    selectActiveTeam: (state) => state.teams[state.activeTeamIndex] ?? null,
    selectTeam: (state, id) => state.teams.find((t) => t.id === id) ?? null,
    /** The team after the current card, or null when the round is complete. */
    selectNextTeam: (state) =>
      state.turnInRound + 1 >= state.teams.length ? null : state.teams[nextTeamIndex(state.activeTeamIndex, state.teams.length)],
  };
}

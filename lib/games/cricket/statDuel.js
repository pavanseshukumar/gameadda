/**
 * Stat Duel — pure engine. Higher or lower on IPL career stats.
 *
 * Each turn has one stat ("IPL sixes"). One player's number is showing; the next
 * player's is hidden. Call whether the hidden one is More or Fewer. Right, and that
 * player's number shows and a new one comes in; keep going until a wrong call or
 * MAX_STREAK in a row. Every right call is worth CALL_POINTS. Teams take turns, one
 * turn each a round (solo: chase your best streak). Two players never tie: the
 * hidden one always has a different number.
 *
 * Purity: randomness comes in on the action (`seed: Math.random()`).
 *
 *   ready ──START_TURN──▶ calling ──CALL──▶ reveal ──CONTINUE──▶ calling (right)
 *                                              └────CONTINUE──▶ turnOver (wrong, or MAX_STREAK) ──NEXT_TURN──▶ ready
 */

import { addScore, buildTeams, nextTeamIndex } from "../core/teams";
import { createRandom } from "../core/shuffle";
import { PLAYERS } from "./players";

export const CALL_POINTS = 10;
/** A perfect turn ends here, so one team can't hog the phone. */
export const MAX_STREAK = 10;

/**
 * The stats a turn can be about. `min`: players below it aren't in that turn's pool
 * (a bowler's 75 runs makes "runs" too easy).
 */
export const STATS = Object.freeze([
  { key: "runs", label: "IPL runs", unit: "runs", min: 500 },
  { key: "sixes", label: "IPL sixes", unit: "sixes", min: 25 },
  { key: "fours", label: "IPL fours", unit: "fours", min: 50 },
  { key: "wickets", label: "IPL wickets", unit: "wickets", min: 25 },
  { key: "matches", label: "IPL matches", unit: "matches", min: 0 },
  { key: "catches", label: "IPL catches", unit: "catches", min: 15 },
  { key: "hs", label: "highest IPL score", unit: "runs", min: 0, minRuns: 500 },
  { key: "fifties", label: "IPL fifties", unit: "fifties", min: 3 },
  { key: "pom", label: "Player of the Match awards", unit: "awards", min: 3 },
]);
const statByKey = new Map(STATS.map((s) => [s.key, s]));

export const PHASES = Object.freeze({
  SETUP: "setup",
  READY: "ready",
  CALLING: "calling",
  REVEAL: "reveal",
  TURN_OVER: "turnOver",
  FINISHED: "finished",
});

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  START_TURN: "START_TURN",
  CALL: "CALL",
  CONTINUE: "CONTINUE",
  NEXT_TURN: "NEXT_TURN",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

const byId = new Map(PLAYERS.map((p) => [p.id, p]));
const poolFor = (stat) => PLAYERS.filter((p) => p[stat.key] >= stat.min && p.runs >= (stat.minRuns ?? 0));
const POOLS = new Map(STATS.map((s) => [s.key, poolFor(s).map((p) => p.id)]));

export const statOf = (key) => statByKey.get(key) ?? null;
export const valueOf = (playerId, key) => byId.get(playerId)?.[key] ?? null;

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    round: 0,
    turnInRound: 0,
    activeTeamIndex: 0,
    statKey: null,
    /** The player whose number shows, and the one to call against it. */
    shownId: null,
    hiddenId: null,
    /** Players already used this turn: nobody comes back. */
    seenIds: [],
    streak: 0,
    /** `{ guess: "more"|"fewer", correct }` after a call. */
    lastCall: null,
    /** This round's streaks by team id. */
    roundResults: {},
    /** The last stat played, so the next turn gets a different one. */
    lastStatKey: null,
    lastEvent: null,
  };
}

const makeEvent = (state, event) => ({ seq: (state.lastEvent?.seq ?? 0) + 1, ...event });

/** A random player from the stat's pool, not seen this turn and not level with `against`. */
function pickPlayer(statKey, seenIds, random, againstId = null) {
  const against = againstId ? valueOf(againstId, statKey) : null;
  const seen = new Set(seenIds);
  const options = POOLS.get(statKey).filter((id) => !seen.has(id) && (against == null || valueOf(id, statKey) !== against));
  return options.length ? options[Math.floor(random() * options.length)] : null;
}

/** A fresh turn for `teamIndex`: a new stat (not last turn's) and the first two players. */
function deal(state, teamIndex, seed) {
  const random = createRandom(seed);
  const choices = STATS.filter((s) => s.key !== state.lastStatKey);
  const stat = choices[Math.floor(random() * choices.length)];
  const shownId = pickPlayer(stat.key, [], random);
  const hiddenId = pickPlayer(stat.key, [shownId], random, shownId);
  return {
    ...state,
    phase: PHASES.READY,
    activeTeamIndex: teamIndex,
    statKey: stat.key,
    lastStatKey: stat.key,
    shownId,
    hiddenId,
    seenIds: [shownId, hiddenId],
    streak: 0,
    lastCall: null,
    lastEvent: null,
  };
}

function endTurn(state) {
  const team = state.teams[state.activeTeamIndex];
  return {
    ...state,
    phase: PHASES.TURN_OVER,
    roundResults: { ...state.roundResults, [team.id]: { streak: state.streak, points: state.streak * CALL_POINTS } },
    lastEvent: makeEvent(state, { type: "turn-over", teamId: team.id, streak: state.streak }),
  };
}

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < 1) return state;
      return deal({ ...state, teams, round: 1, turnInRound: 0, roundResults: {} }, 0, action.seed ?? 0);
    }

    case ACTIONS.START_TURN: {
      if (state.phase !== PHASES.READY) return state;
      return { ...state, phase: PHASES.CALLING, lastEvent: makeEvent(state, { type: "turn-start" }) };
    }

    case ACTIONS.CALL: {
      if (state.phase !== PHASES.CALLING || (action.guess !== "more" && action.guess !== "fewer")) return state;
      const shown = valueOf(state.shownId, state.statKey);
      const hidden = valueOf(state.hiddenId, state.statKey);
      const correct = action.guess === "more" ? hidden > shown : hidden < shown;
      const team = state.teams[state.activeTeamIndex];
      return {
        ...state,
        phase: PHASES.REVEAL,
        streak: correct ? state.streak + 1 : state.streak,
        teams: correct ? addScore(state.teams, team.id, CALL_POINTS) : state.teams,
        lastCall: { guess: action.guess, correct },
        lastEvent: makeEvent(state, { type: correct ? "right" : "wrong", teamId: team.id }),
      };
    }

    case ACTIONS.CONTINUE: {
      if (state.phase !== PHASES.REVEAL) return state;
      if (!state.lastCall?.correct || state.streak >= MAX_STREAK) return endTurn(state);
      const random = createRandom(action.seed ?? 0);
      const nextId = pickPlayer(state.statKey, state.seenIds, random, state.hiddenId);
      // The pool ran dry (it won't, at MAX_STREAK): bank the streak.
      if (!nextId) return endTurn(state);
      return {
        ...state,
        phase: PHASES.CALLING,
        shownId: state.hiddenId,
        hiddenId: nextId,
        seenIds: [...state.seenIds, nextId],
        lastCall: null,
      };
    }

    case ACTIONS.NEXT_TURN: {
      if (state.phase !== PHASES.TURN_OVER) return state;
      const played = state.turnInRound + 1;
      const nextTeam = nextTeamIndex(state.activeTeamIndex, state.teams.length);
      if (played < state.teams.length) return deal({ ...state, turnInRound: played }, nextTeam, action.seed ?? 0);
      return deal({ ...state, round: state.round + 1, turnInRound: 0, roundResults: {} }, nextTeam, action.seed ?? 0);
    }

    case ACTIONS.END_GAME: {
      if (state.phase === PHASES.SETUP || state.phase === PHASES.FINISHED) return state;
      return { ...state, phase: PHASES.FINISHED, lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return { ...createInitialState(), teams: state.teams.map((t) => ({ ...t, score: 0 })), lastStatKey: state.lastStatKey };
    }

    default:
      return state;
  }
}

export function migrateState(saved) {
  if (!saved || typeof saved !== "object") return saved;
  return { ...createInitialState(), ...saved };
}

export function isValidState(state) {
  if (!state || typeof state !== "object" || !Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.seenIds)) return false;
  if (state.phase !== PHASES.SETUP && state.phase !== PHASES.FINISHED) {
    if (state.teams.length < 1 || state.activeTeamIndex >= state.teams.length) return false;
    // A refreshed snapshot can drop a player a saved game still points at.
    if (!statByKey.has(state.statKey) || !byId.has(state.shownId) || !byId.has(state.hiddenId)) return false;
  }
  return true;
}

export const selectActiveTeam = (state) => state.teams[state.activeTeamIndex] ?? null;
export const selectTeam = (state, id) => state.teams.find((t) => t.id === id) ?? null;
/** The team after this turn, or null when the round is complete. */
export const selectNextTeam = (state) =>
  state.turnInRound + 1 >= state.teams.length ? null : state.teams[nextTeamIndex(state.activeTeamIndex, state.teams.length)];

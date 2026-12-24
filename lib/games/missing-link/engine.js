/**
 * Missing Link — pure game engine.
 *
 * The active team sees three Telugu movies that share someone: an actor, the
 * director or the music director. They type that person's name against the clock.
 * Anyone the three films really have in common counts (a lead pair, or a director
 * who also wrote the music, are both right).
 *
 * Naming the link is worth START_POINTS minus what the team spent on help:
 *   a clue           CLUE_COST    who the link is (actor / director / music), a fourth
 *                                 movie with the same person, or their initials
 *   four choices     CHOICES_COST pick the name from four (one more step of help)
 * never below MIN_POINTS. Wrong guesses are free, they only cost time.
 *
 * A steal (teams only; time ran out) starts at half the starting score with
 * help at half the price, never below MIN_STEAL_POINTS, on half the clock.
 *
 * The puzzle arrives on the action (built from the network movie pool), as does
 * anything time-based (`now: Date.now()`).
 */

import { addScore, buildTeams, isSolo, nextTeamIndex } from "../core/teams";
import { DEFAULT_FILM_SET, pickFilmSet } from "../core/popularFilms";
import { pickSeconds } from "../core/turnTime";

export const START_POINTS = 100;
export const CLUE_COST = 15;
export const CHOICES_COST = 30;
export const MIN_POINTS = 10;
export const STEAL_START = START_POINTS / 2;
export const MIN_STEAL_POINTS = 5;
export const STEAL_FACTOR = 0.5;
export const TURN_SECONDS_OPTIONS = [45, 60, 90];
export const DEFAULT_TURN_SECONDS = 60;
const MAX_GUESSES_KEPT = 16;
const TIME_GRACE_MS = 300;

export const ROLES = Object.freeze({
  cast: { label: "Actor", text: "Acted in all three" },
  director: { label: "Director", text: "Directed all three" },
  music: { label: "Music", text: "Composed the music for all three" },
});

export const CLUE_KINDS = Object.freeze(["role", "fourth", "initials"]);
export const CLUE_INFO = Object.freeze({
  role: { label: "Link type", note: "Actor, director or music" },
  fourth: { label: "Fourth movie", note: "One more film they're in" },
  initials: { label: "Initials", note: "First letter of each name" },
});

export const PHASES = Object.freeze({
  SETUP: "setup",
  PLAYING: "playing",
  ROUND_OVER: "roundOver",
  FINISHED: "finished",
});

export const TURN = Object.freeze({ READY: "ready", RUNNING: "running", PAUSED: "paused" });

export const ACTIONS = Object.freeze({
  START_GAME: "START_GAME",
  START_TURN: "START_TURN",
  PAUSE: "PAUSE",
  USE_CLUE: "USE_CLUE",
  SHOW_CHOICES: "SHOW_CHOICES",
  GUESS: "GUESS",
  TIME_UP: "TIME_UP",
  SWAP_PUZZLE: "SWAP_PUZZLE",
  GIVE_UP: "GIVE_UP",
  NEXT_ROUND: "NEXT_ROUND",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

/**
 * @typedef {{ id: string, title: string, year?: number }} LinkFilm
 * @typedef {{ id: string, name: string, role: "cast"|"director"|"music" }} LinkPerson
 * @typedef {{
 *   id: string,              the main link's person id (used to avoid repeats)
 *   films: LinkFilm[],       the three movies
 *   link: LinkPerson,        the person the puzzle was built around
 *   answers: LinkPerson[],   everyone the three films share (link included)
 *   fourth: LinkFilm | null, another film with the link, for the clue
 *   choices: string[],       four names, the link's among them
 * }} LinkPuzzle
 */

export function createInitialState() {
  return {
    phase: PHASES.SETUP,
    teams: [],
    settings: { turnSeconds: DEFAULT_TURN_SECONDS, films: DEFAULT_FILM_SET },
    round: 0,
    roundStarterIndex: 0,
    activeTeamIndex: 0,
    /** @type {LinkPuzzle | null} */
    puzzle: null,
    usedLinkIds: [],
    clues: [],
    choicesShown: false,
    /** Wrong guesses, oldest first: `{ teamId, text }`. */
    guesses: [],
    /** Points the team holding the turn has spent (resets for a steal). */
    spent: 0,
    steal: false,
    turn: { status: TURN.READY, endsAt: null, remainingMs: DEFAULT_TURN_SECONDS * 1000 },
    /** `{ outcome: "solved"|"unsolved"|"revealed", winnerTeamId, points, spent, steal, seconds, named }` */
    roundResult: null,
    lastEvent: null,
  };
}

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function makeEvent(state, event) {
  return { seq: (state.lastEvent?.seq ?? 0) + 1, ...event };
}

const isPerson = (p) => !!p && typeof p.id === "string" && typeof p.name === "string" && !!ROLES[p.role];

export function isValidPuzzle(puzzle) {
  return (
    !!puzzle &&
    typeof puzzle.id === "string" &&
    Array.isArray(puzzle.films) &&
    puzzle.films.length === 3 &&
    puzzle.films.every((f) => f && typeof f.title === "string") &&
    isPerson(puzzle.link) &&
    Array.isArray(puzzle.answers) &&
    puzzle.answers.every(isPerson) &&
    Array.isArray(puzzle.choices)
  );
}

export function turnSecondsFor(state, steal = state.steal) {
  return steal ? Math.ceil(state.settings.turnSeconds * STEAL_FACTOR) : state.settings.turnSeconds;
}

function freshTurn(state, steal = state.steal) {
  return { status: TURN.READY, endsAt: null, remainingMs: turnSecondsFor(state, steal) * 1000 };
}

function isRunning(state) {
  return state.phase === PHASES.PLAYING && state.turn.status === TURN.RUNNING;
}

export function remainingMs(state, now) {
  return state.turn.status === TURN.RUNNING ? Math.max(0, state.turn.endsAt - now) : state.turn.remainingMs;
}

export function costFor(state, cost) {
  return state.steal ? Math.round(cost * STEAL_FACTOR) : cost;
}

export function currentPoints(state) {
  return state.steal ? Math.max(MIN_STEAL_POINTS, STEAL_START - state.spent) : Math.max(MIN_POINTS, START_POINTS - state.spent);
}

/* ------------------------------------------------------------------ */
/* Name matching                                                        */
/* ------------------------------------------------------------------ */

/** "S. S. Rajamouli" → "ssrajamouli"; accents and punctuation dropped. */
export function nameKey(text) {
  return String(text ?? "")
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/** Words of a name worth matching on their own: "S. S. Rajamouli" → ["rajamouli"]. */
function nameParts(name) {
  return String(name)
    .split(/[\s.]+/)
    .map(nameKey)
    .filter((part) => part.length >= 4);
}

function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = temp;
    }
  }
  return row[b.length];
}

/** Nicknames everyone uses, by `nameKey` of the name as TMDB spells it. */
const ALIASES = {
  ntramaraojr: ["ntr", "jrntr", "ntrjr", "tarak"],
  nandamuritarakaramarao: ["ntr", "jrntr", "ntrjr", "tarak"],
  alluarjun: ["bunny"],
  pawankalyan: ["pk"],
  nandamuribalakrishna: ["balayya", "balakrishna", "nbk"],
  ssrajamouli: ["ssr", "jakkanna"],
  mmkeeravaani: ["keeravani", "keeravaani", "mmk", "mmkeeravani"],
  devisriprasad: ["dsp"],
  sthaman: ["thaman", "thamanss"],
};

/**
 * True when a typed guess names `name`: the full name (spaces and dots ignored,
 * a typo allowed in longer names), or one distinctive word of it (≥ 5 letters,
 * e.g. "Rajamouli" or "Mahesh"), or that word with a typo when it's long.
 */
export function isNameMatch(name, guess) {
  const typed = nameKey(guess);
  const full = nameKey(name);
  if (typed.length < 2 || !full) return false;
  if (typed === full || ALIASES[full]?.includes(typed)) return true;
  if (full.length >= 8 && editDistance(typed, full) <= Math.floor(full.length / 8)) return true;
  return nameParts(name).some((part) => part.length >= 5 && (typed === part || (part.length >= 7 && editDistance(typed, part) <= 1)));
}

/** The person among the puzzle's answers that a guess names, or null. */
export function matchAnswer(puzzle, guess) {
  if (!puzzle) return null;
  return puzzle.answers.find((p) => isNameMatch(p.name, guess)) ?? null;
}

/** "S. S. Rajamouli" → "S. S. R."; "Mahesh Babu" → "M. B." */
export function initialsOf(name) {
  return String(name)
    .split(/[\s.]+/)
    .filter(Boolean)
    .map((part) => `${part[0].toUpperCase()}.`)
    .join(" ");
}

/** A clue's text, or "" when the puzzle can't give it. */
export function clueText(puzzle, kind) {
  if (!puzzle) return "";
  switch (kind) {
    case "role":
      return ROLES[puzzle.link.role].text;
    case "fourth":
      return puzzle.fourth ? `${puzzle.fourth.title}${puzzle.fourth.year ? ` (${puzzle.fourth.year})` : ""}` : "";
    case "initials":
      return initialsOf(puzzle.link.name);
    default:
      return "";
  }
}

function canGiveClue(state, kind) {
  return CLUE_KINDS.includes(kind) && !state.clues.includes(kind) && clueText(state.puzzle, kind) !== "";
}

/* ------------------------------------------------------------------ */
/* Round flow                                                           */
/* ------------------------------------------------------------------ */

function deal(state, { puzzle, recycled, starterIndex, round, eventType }) {
  return {
    ...state,
    phase: PHASES.PLAYING,
    round,
    roundStarterIndex: starterIndex,
    activeTeamIndex: starterIndex,
    puzzle,
    usedLinkIds: recycled ? [puzzle.id] : [...state.usedLinkIds.filter((id) => id !== puzzle.id), puzzle.id],
    clues: [],
    choicesShown: false,
    guesses: [],
    spent: 0,
    steal: false,
    turn: freshTurn(state, false),
    roundResult: null,
    lastEvent: makeEvent(state, { type: recycled ? "puzzles-recycled" : eventType }),
  };
}

function endRound(state, result, event) {
  return { ...state, phase: PHASES.ROUND_OVER, turn: freshTurn(state, false), roundResult: result, lastEvent: makeEvent(state, event) };
}

const NO_WINNER = { winnerTeamId: null, points: 0, spent: 0, steal: false, seconds: null, named: null };

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP || !isValidPuzzle(action.puzzle)) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < 1) return state;
      const turnSeconds = pickSeconds(action.settings?.turnSeconds, TURN_SECONDS_OPTIONS, DEFAULT_TURN_SECONDS);
      return deal(
        { ...state, teams, settings: { turnSeconds, films: pickFilmSet(action.settings?.films) } },
        { puzzle: action.puzzle, recycled: !!action.recycled, starterIndex: 0, round: 1, eventType: "round-start" },
      );
    }

    case ACTIONS.START_TURN: {
      if (state.phase !== PHASES.PLAYING || state.turn.status === TURN.RUNNING) return state;
      return { ...state, turn: { status: TURN.RUNNING, endsAt: action.now + state.turn.remainingMs, remainingMs: state.turn.remainingMs } };
    }

    case ACTIONS.PAUSE: {
      if (!isRunning(state)) return state;
      return { ...state, turn: { status: TURN.PAUSED, endsAt: null, remainingMs: Math.max(0, state.turn.endsAt - action.now) } };
    }

    case ACTIONS.USE_CLUE: {
      if (!isRunning(state) || !canGiveClue(state, action.clue)) return state;
      return {
        ...state,
        clues: [...state.clues, action.clue],
        spent: state.spent + costFor(state, CLUE_COST),
        lastEvent: makeEvent(state, { type: "clue", clue: action.clue }),
      };
    }

    case ACTIONS.SHOW_CHOICES: {
      if (!isRunning(state) || state.choicesShown || state.puzzle.choices.length < 2) return state;
      return {
        ...state,
        choicesShown: true,
        spent: state.spent + costFor(state, CHOICES_COST),
        lastEvent: makeEvent(state, { type: "choices" }),
      };
    }

    case ACTIONS.GUESS: {
      if (!isRunning(state) || action.now > state.turn.endsAt + TIME_GRACE_MS) return state;
      const text = String(action.text ?? "").trim().slice(0, 60);
      if (!text) return state;
      const team = state.teams[state.activeTeamIndex];
      const hit = matchAnswer(state.puzzle, text);

      if (hit) {
        const left = remainingMs(state, action.now);
        const points = currentPoints(state);
        return endRound(
          { ...state, teams: addScore(state.teams, team.id, points) },
          {
            outcome: "solved",
            winnerTeamId: team.id,
            points,
            spent: state.spent,
            steal: state.steal,
            seconds: Math.max(1, Math.round((turnSecondsFor(state) * 1000 - left) / 1000)),
            named: hit,
          },
          { type: "solved", teamId: team.id, points },
        );
      }

      const guesses = [...state.guesses, { teamId: team.id, text }].slice(-MAX_GUESSES_KEPT);
      return { ...state, guesses, lastEvent: makeEvent(state, { type: "wrong", teamId: team.id, guess: text }) };
    }

    case ACTIONS.TIME_UP: {
      if (!isRunning(state) || action.now < state.turn.endsAt - TIME_GRACE_MS) return state;
      const team = state.teams[state.activeTeamIndex];
      if (state.steal || isSolo(state.teams)) {
        return endRound(state, { outcome: "unsolved", ...NO_WINNER }, { type: "timeout", teamId: team.id });
      }
      const nextIndex = nextTeamIndex(state.activeTeamIndex, state.teams.length);
      return {
        ...state,
        steal: true,
        activeTeamIndex: nextIndex,
        spent: 0,
        turn: freshTurn(state, true),
        lastEvent: makeEvent(state, { type: "timeout", teamId: team.id, nextTeamId: state.teams[nextIndex].id, steal: true }),
      };
    }

    case ACTIONS.SWAP_PUZZLE: {
      if (state.phase !== PHASES.PLAYING || state.turn.status !== TURN.READY || state.steal || !isValidPuzzle(action.puzzle)) return state;
      return deal(state, {
        puzzle: action.puzzle,
        recycled: !!action.recycled,
        starterIndex: state.roundStarterIndex,
        round: state.round,
        eventType: "swapped",
      });
    }

    case ACTIONS.GIVE_UP: {
      if (state.phase !== PHASES.PLAYING) return state;
      return endRound(state, { outcome: "revealed", ...NO_WINNER }, { type: "revealed" });
    }

    case ACTIONS.NEXT_ROUND: {
      if (state.phase !== PHASES.ROUND_OVER || !isValidPuzzle(action.puzzle)) return state;
      return deal(state, {
        puzzle: action.puzzle,
        recycled: !!action.recycled,
        starterIndex: nextTeamIndex(state.roundStarterIndex, state.teams.length),
        round: state.round + 1,
        eventType: "round-start",
      });
    }

    case ACTIONS.END_GAME: {
      if (state.phase !== PHASES.PLAYING && state.phase !== PHASES.ROUND_OVER) return state;
      return { ...state, phase: PHASES.FINISHED, turn: freshTurn(state, false), lastEvent: null };
    }

    case ACTIONS.NEW_GAME: {
      return {
        ...createInitialState(),
        teams: state.teams.map((team) => ({ ...team, score: 0 })),
        settings: state.settings,
        usedLinkIds: state.usedLinkIds,
      };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

export function migrateState(saved, { now } = {}) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(), ...saved };
  if (state.turn?.status === TURN.RUNNING) {
    state.turn = { status: TURN.PAUSED, endsAt: null, remainingMs: Math.max(0, (state.turn.endsAt ?? 0) - (now ?? 0)) };
  }
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object") return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.guesses) || !Array.isArray(state.usedLinkIds) || !Array.isArray(state.clues)) return false;
  if (state.phase === PHASES.PLAYING || state.phase === PHASES.ROUND_OVER) {
    if (!isValidPuzzle(state.puzzle) || state.teams.length < 1 || state.activeTeamIndex >= state.teams.length) return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Selectors                                                            */
/* ------------------------------------------------------------------ */

export function selectActiveTeam(state) {
  return state.teams[state.activeTeamIndex] ?? null;
}

export function selectTeam(state, teamId) {
  return state.teams.find((team) => team.id === teamId) ?? null;
}

export function selectClueOptions(state) {
  return CLUE_KINDS.map((kind) => ({ kind, ...CLUE_INFO[kind], value: clueText(state.puzzle, kind) }));
}

export function selectCanClue(state) {
  return CLUE_KINDS.some((kind) => canGiveClue(state, kind));
}

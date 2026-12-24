/**
 * Star Trio & Director's Cut — one pure engine, two sets of rules.
 *
 * The active team gets a few names from a secret Telugu movie and types guesses
 * against the clock:
 *
 *   "trio"  Star Trio       two stars, picked at random from the cast, to start; a third
 *                           (and more) costs points.
 *   "duo"   Director's Cut  one star plus the director. Wrong guesses that are real
 *                           Telugu movies get a Hot & Cold temperature: how much
 *                           they share with the secret (director, cast, music, year, genre).
 *
 * Naming the movie is worth START_POINTS minus whatever the team spent:
 *   another star   STAR_COST   (the next name down the cast list)
 *   a clue         CLUE_COST   (trio: year, director or music · duo: year, music or genre)
 *   a reading      READING_COST (duo only: each wrong guess that gets a temperature)
 * never below MIN_POINTS.
 *
 * A steal (teams only; the first team ran out of time) starts at half the starting
 * score and drops at half the cost per buy, never below MIN_STEAL_POINTS. The stealing
 * team sees everything revealed so far, and gets half the time.
 *
 * The secret arrives on the action (the movie pool is a network resource), as does
 * anything time-based (`now: Date.now()`).
 */

import { addScore, buildTeams, isSolo, nextTeamIndex } from "../core/teams";
import { isGuessCorrect, isOwnName } from "../core/movieTitles";
import { compareMovies, isPoolSecret } from "../hot-and-cold/temperature";
import { DEFAULT_FILM_SET, pickFilmSet } from "../core/popularFilms";
import { pickSeconds } from "../core/turnTime";

export const START_POINTS = 100;
export const STAR_COST = 15;
export const CLUE_COST = 15;
export const READING_COST = 5;
export const MIN_POINTS = 10;
export const STEAL_START = START_POINTS / 2;
export const MIN_STEAL_POINTS = 5;
/** A steal gets this share of the timer, and pays this share of each cost. */
export const STEAL_FACTOR = 0.5;
export const TURN_SECONDS_OPTIONS = [45, 60, 90];
export const DEFAULT_TURN_SECONDS = 60;
const MAX_GUESSES_KEPT = 16;
const TIME_GRACE_MS = 300;

export const MODES = Object.freeze({
  trio: Object.freeze({ id: "trio", startStars: 2, showDirector: false, readings: false, suggestions: true, randomStars: true, clueKinds: ["year", "director", "music"] }),
  duo: Object.freeze({ id: "duo", startStars: 1, showDirector: true, readings: true, suggestions: true, randomStars: false, clueKinds: ["year", "music", "genre"] }),
});

/** Cast size a secret needs: the stars shown at the start plus at least one more to ask for. */
export function minCastFor(mode) {
  return MODES[mode].startStars + 1;
}

export const CLUE_INFO = Object.freeze({
  year: { label: "Year", note: "When it came out" },
  director: { label: "Director", note: "Who directed it" },
  music: { label: "Music", note: "Who scored it" },
  genre: { label: "Genre", note: "What kind of film" },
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
  MORE_STAR: "MORE_STAR",
  USE_CLUE: "USE_CLUE",
  GUESS: "GUESS",
  TIME_UP: "TIME_UP",
  SWAP_MOVIE: "SWAP_MOVIE",
  GIVE_UP: "GIVE_UP",
  NEXT_ROUND: "NEXT_ROUND",
  END_GAME: "END_GAME",
  NEW_GAME: "NEW_GAME",
});

export function createInitialState(mode = "trio") {
  const id = MODES[mode] ? mode : "trio";
  return {
    mode: id,
    phase: PHASES.SETUP,
    teams: [],
    settings: { turnSeconds: DEFAULT_TURN_SECONDS, films: DEFAULT_FILM_SET },
    round: 0,
    roundStarterIndex: 0,
    activeTeamIndex: 0,
    /** Output of `prepareStarSecret()`: the movie with its ordered `stars`. */
    secret: null,
    usedSecretIds: [],
    /** How many names from `secret.stars` are showing. */
    starsShown: MODES[id].startStars,
    /** Clue kinds revealed this round. */
    clues: [],
    /**
     * Wrong guesses, oldest first: `{ teamId, text }`, plus `movie` and `result`
     * (a temperature reading) in Director's Cut when the guess is a known movie.
     */
    guesses: [],
    /** Points the team holding the turn has spent (resets for a steal). */
    spent: 0,
    steal: false,
    turn: { status: TURN.READY, endsAt: null, remainingMs: DEFAULT_TURN_SECONDS * 1000 },
    /** `{ outcome: "solved"|"unsolved"|"revealed", winnerTeamId, points, spent, steal, seconds }` */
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

export function isValidSecret(secret) {
  return (
    !!secret &&
    typeof secret.id === "string" &&
    isPoolSecret(secret) &&
    typeof secret.title === "string" &&
    Array.isArray(secret.stars) &&
    secret.stars.length > 0 &&
    Array.isArray(secret.cast) &&
    Array.isArray(secret.directors) &&
    Array.isArray(secret.composers) &&
    Array.isArray(secret.genres)
  );
}

function config(state) {
  return MODES[state.mode] ?? MODES.trio;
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

/** What a buy costs the team holding the turn (half on a steal). */
export function costFor(state, cost) {
  return state.steal ? Math.round(cost * STEAL_FACTOR) : cost;
}

/** What naming the movie is worth right now. */
export function currentPoints(state) {
  return state.steal ? Math.max(MIN_STEAL_POINTS, STEAL_START - state.spent) : Math.max(MIN_POINTS, START_POINTS - state.spent);
}

/**
 * True when a guess names the secret. Spelling is forgiving, but the exact name of another
 * film (`movie`, when the guess is one the pool knows) isn't a typo: "Mirai" isn't "Mirchi".
 */
export function isAnswer(secret, guess, movie = null) {
  if (movie?.id === secret.id) return true;
  return isGuessCorrect(secret, guess) && (!movie || isOwnName(secret, guess));
}

/** The text of a clue for the secret, or "" when it doesn't have that detail. */
export function clueText(secret, kind) {
  if (!secret) return "";
  switch (kind) {
    case "year":
      return secret.year ? String(secret.year) : "";
    case "director":
      return secret.directors.map((p) => p.name).join(" & ");
    case "music":
      return secret.composers.map((p) => p.name).join(" & ");
    case "genre":
      return secret.genres
        .slice(0, 2)
        .map((g) => g.name)
        .join(", ");
    default:
      return "";
  }
}

function canGiveClue(state, kind) {
  return config(state).clueKinds.includes(kind) && !state.clues.includes(kind) && clueText(state.secret, kind) !== "";
}

function deal(state, { secret, recycled, starterIndex, round, eventType }) {
  return {
    ...state,
    phase: PHASES.PLAYING,
    round,
    roundStarterIndex: starterIndex,
    activeTeamIndex: starterIndex,
    secret,
    usedSecretIds: recycled ? [secret.id] : [...state.usedSecretIds.filter((id) => id !== secret.id), secret.id],
    starsShown: Math.min(config(state).startStars, secret.stars.length),
    clues: [],
    guesses: [],
    spent: 0,
    steal: false,
    turn: freshTurn(state, false),
    roundResult: null,
    lastEvent: makeEvent(state, { type: recycled ? "movies-recycled" : eventType }),
  };
}

function endRound(state, result, event) {
  return { ...state, phase: PHASES.ROUND_OVER, turn: freshTurn(state, false), roundResult: result, lastEvent: makeEvent(state, event) };
}

const NO_WINNER = { winnerTeamId: null, points: 0, spent: 0, steal: false, seconds: null };

/** The slice of a guessed pool movie the engine needs for a reading. */
function isGuessMovie(movie) {
  return !!movie && typeof movie.id === "string" && typeof movie.title === "string" && Array.isArray(movie.c);
}

/* ------------------------------------------------------------------ */
/* Reducer                                                              */
/* ------------------------------------------------------------------ */

export function reducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_GAME: {
      if (state.phase !== PHASES.SETUP || !isValidSecret(action.secret)) return state;
      const teams = buildTeams(action.teams ?? []);
      if (teams.length < 1) return state;
      const turnSeconds = pickSeconds(action.settings?.turnSeconds, TURN_SECONDS_OPTIONS, DEFAULT_TURN_SECONDS);
      return deal(
        { ...state, teams, settings: { turnSeconds, films: pickFilmSet(action.settings?.films) } },
        { secret: action.secret, recycled: !!action.recycled, starterIndex: 0, round: 1, eventType: "round-start" },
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

    case ACTIONS.MORE_STAR: {
      if (!isRunning(state) || state.starsShown >= state.secret.stars.length) return state;
      const star = state.secret.stars[state.starsShown];
      return {
        ...state,
        starsShown: state.starsShown + 1,
        spent: state.spent + costFor(state, STAR_COST),
        lastEvent: makeEvent(state, { type: "star", name: star.name }),
      };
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

    case ACTIONS.GUESS: {
      if (!isRunning(state) || action.now > state.turn.endsAt + TIME_GRACE_MS) return state;
      const text = String(action.title ?? "").trim().slice(0, 80);
      if (!text) return state;
      const team = state.teams[state.activeTeamIndex];
      const movie = isGuessMovie(action.movie) ? action.movie : null;

      if (isAnswer(state.secret, text, movie)) {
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
          },
          { type: "solved", teamId: team.id, points },
        );
      }

      // Director's Cut: a real movie gets a temperature reading (once per movie per round).
      if (config(state).readings && movie) {
        const earlier = state.guesses.find((g) => g.movie?.id === movie.id);
        if (earlier) return { ...state, lastEvent: makeEvent(state, { type: "repeat", title: movie.title }) };
        const result = compareMovies(state.secret, movie);
        const entry = { teamId: team.id, text: movie.title, movie: { id: movie.id, title: movie.title, ...(movie.year ? { year: movie.year } : {}) }, result };
        return {
          ...state,
          guesses: [...state.guesses, entry].slice(-MAX_GUESSES_KEPT),
          spent: state.spent + costFor(state, READING_COST),
          lastEvent: makeEvent(state, { type: "reading", teamId: team.id, title: movie.title, score: result.score }),
        };
      }

      const guesses = [...state.guesses, { teamId: team.id, text }].slice(-MAX_GUESSES_KEPT);
      return {
        ...state,
        guesses,
        lastEvent: makeEvent(state, { type: config(state).readings ? "unknown" : "wrong", teamId: team.id, guess: text }),
      };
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

    case ACTIONS.SWAP_MOVIE: {
      // A different movie before the turn starts (someone recognises it straight away, or it's a dud).
      if (state.phase !== PHASES.PLAYING || state.turn.status !== TURN.READY || state.steal || !isValidSecret(action.secret)) return state;
      return deal(state, {
        secret: action.secret,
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
      if (state.phase !== PHASES.ROUND_OVER || !isValidSecret(action.secret)) return state;
      return deal(state, {
        secret: action.secret,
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
        ...createInitialState(state.mode),
        teams: state.teams.map((team) => ({ ...team, score: 0 })),
        settings: state.settings,
        usedSecretIds: state.usedSecretIds,
      };
    }

    default:
      return state;
  }
}

/* ------------------------------------------------------------------ */
/* Persistence                                                          */
/* ------------------------------------------------------------------ */

/** On load: a timer that was running when the page closed comes back paused. */
export function migrateState(saved, { now } = {}) {
  if (!saved || typeof saved !== "object") return saved;
  const state = { ...createInitialState(saved.mode), ...saved };
  if (state.turn?.status === TURN.RUNNING) {
    state.turn = { status: TURN.PAUSED, endsAt: null, remainingMs: Math.max(0, (state.turn.endsAt ?? 0) - (now ?? 0)) };
  }
  return state;
}

export function isValidState(state) {
  if (!state || typeof state !== "object" || !MODES[state.mode]) return false;
  if (!Object.values(PHASES).includes(state.phase)) return false;
  if (!Array.isArray(state.teams) || !Array.isArray(state.guesses) || !Array.isArray(state.usedSecretIds) || !Array.isArray(state.clues)) return false;
  if (state.phase === PHASES.PLAYING || state.phase === PHASES.ROUND_OVER) {
    if (!isValidSecret(state.secret) || state.teams.length < 1 || state.activeTeamIndex >= state.teams.length) return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Selectors                                                            */
/* ------------------------------------------------------------------ */

export function selectMode(state) {
  return config(state);
}

export function selectActiveTeam(state) {
  return state.teams[state.activeTeamIndex] ?? null;
}

export function selectTeam(state, teamId) {
  return state.teams.find((team) => team.id === teamId) ?? null;
}

/** The names on show: `[{ id, name }]`, in the order they were revealed. */
export function selectStars(state) {
  return state.secret?.stars.slice(0, state.starsShown) ?? [];
}

export function selectCanAddStar(state) {
  return !!state.secret && state.starsShown < state.secret.stars.length;
}

/** The director line for Director's Cut. */
export function selectDirector(state) {
  return clueText(state.secret, "director");
}

/** The clue picker's choices: `{ kind, label, note, value }` (value "" when unknown). */
export function selectClueOptions(state) {
  return config(state).clueKinds.map((kind) => ({ kind, ...CLUE_INFO[kind], value: clueText(state.secret, kind) }));
}

export function selectCanClue(state) {
  return config(state).clueKinds.some((kind) => canGiveClue(state, kind));
}

/** The readings (Director's Cut), hottest first, ties newest first; with `index` for GuessBoard. */
export function selectReadings(state) {
  return state.guesses
    .map((guess, index) => ({ ...guess, index }))
    .filter((guess) => guess.result)
    .sort((a, b) => b.result.score - a.result.score || b.index - a.index);
}

/** Plain wrong guesses (no reading). */
export function selectMisses(state) {
  return state.guesses.filter((guess) => !guess.result);
}

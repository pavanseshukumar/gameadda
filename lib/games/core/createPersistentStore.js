/** Every store on the page by key. */
const stores = new Map();

/**
 * Keys asked to start fresh before their store loaded. Also noted in sessionStorage: without
 * internet, going to a game reloads the page, and the note has to get there too.
 */
const freshKeys = new Set();
const FRESH = "gameadda:fresh:";

function noteFresh(key) {
  freshKeys.add(key);
  try {
    window.sessionStorage.setItem(FRESH + key, "1");
  } catch {
    // storage blocked: the note in memory covers the usual case
  }
}

function takeFresh(key) {
  let noted = freshKeys.delete(key);
  try {
    noted = window.sessionStorage.getItem(FRESH + key) !== null || noted;
    window.sessionStorage.removeItem(FRESH + key);
  } catch {
    // as above
  }
  return noted;
}

/**
 * Send a game back to its setup screen, whatever it was in the middle of. Works whether or
 * not the game's code has loaded yet. Every engine takes a "NEW_GAME" action for this, and
 * keeps its settings and the cards already seen.
 */
export function startFresh(key) {
  const store = stores.get(key);
  if (store) store.dispatch({ type: "NEW_GAME" });
  else noteFresh(key);
}

/** The store at `key`, if its game keeps track of what's been played (its `played` option), else null. */
export function playedStore(key) {
  const store = stores.get(key);
  return store?.played ? store : null;
}

/**
 * A tiny, framework-agnostic store that runs a pure reducer and mirrors its
 * state into localStorage. Designed for `useSyncExternalStore`:
 *
 *  - `getServerSnapshot()` returns `null`, so server prerender and hydration
 *    render a neutral loading state (no hydration mismatch).
 *  - `getSnapshot()` lazily restores the saved session on the client.
 *
 * Every party game can create its own store with its own key and reducer.
 *
 * `played` is for a game that keeps what it has already dealt, so it isn't dealt again:
 * `{ ids, one, many }`, the state's list of ids and what to call them ("film", "films").
 * The setup screen then offers to reset it (components/game/PlayedReset.js).
 */
export function createPersistentStore({
  key,
  version,
  reducer,
  createInitialState,
  validate = () => true,
  migrate = (state) => state,
  serialize = (state) => state,
  played = null,
}) {
  let state;
  let loaded = false;
  const listeners = new Set();
  let storageListenerAttached = false;

  function readSaved() {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed?.version !== version) return null;
      // `now` lets games adjust time-based state on load (e.g. pause a running timer).
      const restored = migrate(parsed.state, { now: Date.now() });
      return validate(restored) ? restored : null;
    } catch {
      return null;
    }
  }

  function ensureLoaded() {
    if (loaded) return;
    loaded = true;
    state = readSaved() ?? createInitialState();
    if (takeFresh(key)) {
      state = reducer(state, { type: "NEW_GAME" });
      persist();
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(key, JSON.stringify({ version, state: serialize(state) }));
    } catch {
      // Storage may be full or unavailable (private mode). The game still works in memory.
    }
  }

  function emit() {
    listeners.forEach((listener) => listener());
  }

  function onStorage(event) {
    // Keep multiple tabs of the same game in sync.
    if (event.key !== key) return;
    state = readSaved() ?? createInitialState();
    emit();
  }

  function setState(next) {
    state = next;
    persist();
    emit();
  }

  const store = {
    played,
    /** Let everything already played come up again. Draws are random, so in a new order. */
    resetPlayed() {
      ensureLoaded();
      setState({ ...state, [played.ids]: [] });
    },
    getSnapshot() {
      ensureLoaded();
      return state;
    },
    getServerSnapshot() {
      return null;
    },
    subscribe(listener) {
      listeners.add(listener);
      if (!storageListenerAttached && typeof window !== "undefined") {
        window.addEventListener("storage", onStorage);
        storageListenerAttached = true;
      }
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0 && storageListenerAttached) {
          window.removeEventListener("storage", onStorage);
          storageListenerAttached = false;
        }
      };
    },
    dispatch(action) {
      ensureLoaded();
      const next = reducer(state, action);
      if (next !== state) setState(next);
    },
  };
  stores.set(key, store);
  return store;
}

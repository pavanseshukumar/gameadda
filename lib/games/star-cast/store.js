import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

const options = (mode) => ({
  version: 1,
  played: { ids: "usedSecretIds", one: "film", many: "films" },
  reducer,
  createInitialState: () => createInitialState(mode),
  migrate: (saved, ctx) => migrateState(saved?.mode === mode ? saved : null, ctx),
  validate: (state) => isValidState(state) && state.mode === mode,
  serialize: (state) => ({ ...state, lastEvent: null }),
});

export const starTrioStore = createPersistentStore({ key: "gameadda:star-trio", ...options("trio") });
export const directorsCutStore = createPersistentStore({ key: "gameadda:directors-cut", ...options("duo") });

export const STORES = { trio: starTrioStore, duo: directorsCutStore };

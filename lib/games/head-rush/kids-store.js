import { createPersistentStore } from "../core/createPersistentStore";
import { KIDS_DEFAULTS, createInitialState, isValidState, migrateState, reducer } from "./engine";

/** Head Rush Kids keeps its own saved game, so it never clashes with grown-up Head Rush. */
export const headRushKidsStore = createPersistentStore({
  key: "gameadda:head-rush-kids",
  version: 1,
  played: { ids: "usedWordIds", one: "word", many: "words" },
  reducer,
  createInitialState: () => createInitialState(KIDS_DEFAULTS),
  migrate: migrateState,
  validate: isValidState,
});

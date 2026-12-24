import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const headRushStore = createPersistentStore({
  key: "gameadda:head-rush",
  version: 1,
  played: { ids: "usedWordIds", one: "word", many: "words" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
});

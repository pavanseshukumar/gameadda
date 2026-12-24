import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const imposterStore = createPersistentStore({
  key: "gameadda:imposter",
  version: 1,
  played: { ids: "usedWordIds", one: "word", many: "words" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
});

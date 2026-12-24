import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

export const passTheBombStore = createPersistentStore({
  key: "gameadda:pass-the-bomb",
  version: 1,
  played: { ids: "usedChallengeIds", one: "challenge", many: "challenges" },
  reducer,
  createInitialState,
  migrate: migrateState,
  validate: isValidState,
  serialize: (state) => ({ ...state, lastEvent: null }),
});

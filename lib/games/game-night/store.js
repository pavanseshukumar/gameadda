import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, reducer } from "./engine";

export const nightStore = createPersistentStore({
  key: "gameadda:game-night",
  version: 1,
  reducer,
  createInitialState,
  validate: isValidState,
});

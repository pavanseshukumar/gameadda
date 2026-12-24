import { createPersistentStore } from "../core/createPersistentStore";
import { createInitialState, isValidState, migrateState, reducer } from "./engine";

const storeFor = (key) =>
  createPersistentStore({
    key,
    version: 1,
    played: { ids: "usedSongIds", one: "song", many: "songs" },
    reducer,
    createInitialState,
    migrate: migrateState,
    validate: isValidState,
    serialize: (state) => ({ ...state, lastEvent: null }),
  });

export const musicDirectorStore = storeFor("gameadda:music-director");
export const nameTheSingerStore = storeFor("gameadda:name-the-singer");

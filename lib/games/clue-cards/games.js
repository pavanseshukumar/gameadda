import { createPersistentStore } from "../core/createPersistentStore";
import { createClueGame } from "./engine";
import { SONG_CARDS } from "./songs";
import { MEME_CARDS } from "./memes";
import { TITLE_CARDS } from "./titles";

/** Engine + saved session for one clue-card game. */
function withStore(key, cards) {
  const game = createClueGame(cards);
  const store = createPersistentStore({
    key,
    version: 1,
    reducer: game.reducer,
    createInitialState: game.createInitialState,
    migrate: game.migrateState,
    validate: game.isValidState,
    serialize: (state) => ({ ...state, lastEvent: null }),
  });
  return { ...game, store };
}

export const songStory = withStore("gameadda:song-story", SONG_CARDS);
export const memeDialogue = withStore("gameadda:meme-dialogue", MEME_CARDS);
export const lostInTranslation = withStore("gameadda:lost-in-translation", TITLE_CARDS);

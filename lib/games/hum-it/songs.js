/**
 * Songs for Hum It: the same Telugu film songs Tune In plays (Tune In draws
 * from Guess the Song's list), so a song added there shows up here too.
 * One person hums the song title's tune (no words), their team names it.
 */

import { SONGS } from "../guess-the-song/songs";

/** @type {{ id: string, title: string, from: string, year: number|null }[]} */
export const HUM_SONGS = SONGS.map((s) => ({ id: s.id, title: s.title, from: s.movie, year: s.year ?? null }));
export const HUM_SONG_IDS = HUM_SONGS.map((s) => s.id);

const BY_ID = new Map(HUM_SONGS.map((s) => [s.id, s]));
export const getHumSong = (id) => BY_ID.get(id) ?? null;

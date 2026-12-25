import { BOARD_POSITIONS_STORAGE_KEY } from "./board-position-repository.ts";
import { CLEARED_ROOMS_STORAGE_KEY } from "./cleared-room-repository.ts";
import { DROPPED_TREASURE_STORAGE_KEY } from "./dropped-treasure-repository.ts";
import { HERO_TREASURE_STORAGE_KEY } from "./hero-treasure-repository.ts";
import { MONSTER_IN_PLAY_STORAGE_KEY } from "./monster-in-play-repository.ts";
import { SECRET_DOOR_DISCOVERERS_STORAGE_KEY } from "./secret-door-discoverers-repository.ts";
import { TREASURE_DECKS_STORAGE_KEY } from "./treasure-decks-repository.ts";
import { TURN_STORAGE_KEY } from "./turn-repository.ts";

export type SavedGameStore = {
  removeItem(key: string): void;
};

export const SAVED_GAME_STORAGE_KEYS: readonly string[] = [
  BOARD_POSITIONS_STORAGE_KEY,
  TURN_STORAGE_KEY,
  SECRET_DOOR_DISCOVERERS_STORAGE_KEY,
  CLEARED_ROOMS_STORAGE_KEY,
  DROPPED_TREASURE_STORAGE_KEY,
  HERO_TREASURE_STORAGE_KEY,
  TREASURE_DECKS_STORAGE_KEY,
  MONSTER_IN_PLAY_STORAGE_KEY,
];

export function eraseSavedGame(store: SavedGameStore): void {
  for (const key of SAVED_GAME_STORAGE_KEYS) {
    store.removeItem(key);
  }
}

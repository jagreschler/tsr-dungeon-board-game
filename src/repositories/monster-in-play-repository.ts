import type { MonsterInPlay } from "../models/monster-in-play.ts";

export const MONSTER_IN_PLAY_STORAGE_KEY = "dungeon.monster-in-play";

export type MonsterInPlayStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type StoredMonsterInPlay = {
  monster: MonsterInPlay | null;
};

export function writeMonsterInPlayToStore(
  store: MonsterInPlayStore,
  monsterInPlay: MonsterInPlay | undefined,
): void {
  const monster = monsterInPlay === undefined ? null : monsterInPlay;
  const storedMonsterInPlay: StoredMonsterInPlay = { monster };
  store.setItem(
    MONSTER_IN_PLAY_STORAGE_KEY,
    JSON.stringify(storedMonsterInPlay),
  );
}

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
  if (monsterInPlay === undefined) {
    const storedMonsterInPlay: StoredMonsterInPlay = { monster: null };
    store.setItem(
      MONSTER_IN_PLAY_STORAGE_KEY,
      JSON.stringify(storedMonsterInPlay),
    );
    return;
  }

  const storedMonster: MonsterInPlay = {
    monsterName: monsterInPlay.monsterName,
    spaceIdentifier: monsterInPlay.spaceIdentifier,
    mustFight: monsterInPlay.mustFight,
  };
  const storedMonsterInPlay: StoredMonsterInPlay = {
    monster: storedMonster,
  };
  store.setItem(
    MONSTER_IN_PLAY_STORAGE_KEY,
    JSON.stringify(storedMonsterInPlay),
  );
}

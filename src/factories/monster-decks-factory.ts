import {
  shuffledMonsterDecks,
  type MonsterDecks,
} from "../catalogs/monster-decks.ts";

export function createMonsterDecks(): MonsterDecks {
  const monsterDecks = shuffledMonsterDecks();
  return monsterDecks;
}

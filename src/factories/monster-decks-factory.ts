import {
  LEVEL_1_MONSTER_NAMES,
  LEVEL_2_MONSTER_NAMES,
  LEVEL_3_MONSTER_NAMES,
  LEVEL_4_MONSTER_NAMES,
  LEVEL_5_MONSTER_NAMES,
  LEVEL_6_MONSTER_NAMES,
  type MonsterDecks,
} from "../catalogs/monster-decks.ts";
import { Deck, type RandomSource } from "../models/deck.ts";

export function createMonsterDecks(
  random: RandomSource = { nextFloat: () => Math.random() },
): MonsterDecks {
  const level1Deck = new Deck<string>(LEVEL_1_MONSTER_NAMES);
  level1Deck.shuffle(random);
  const level2Deck = new Deck<string>(LEVEL_2_MONSTER_NAMES);
  level2Deck.shuffle(random);
  const level3Deck = new Deck<string>(LEVEL_3_MONSTER_NAMES);
  level3Deck.shuffle(random);
  const level4Deck = new Deck<string>(LEVEL_4_MONSTER_NAMES);
  level4Deck.shuffle(random);
  const level5Deck = new Deck<string>(LEVEL_5_MONSTER_NAMES);
  level5Deck.shuffle(random);
  const level6Deck = new Deck<string>(LEVEL_6_MONSTER_NAMES);
  level6Deck.shuffle(random);
  const monsterDecks: MonsterDecks = {
    1: level1Deck,
    2: level2Deck,
    3: level3Deck,
    4: level4Deck,
    5: level5Deck,
    6: level6Deck,
  };
  return monsterDecks;
}

import {
  LEVEL_2_MONSTER_NAMES,
  type MonsterDecks,
} from "../catalogs/monster-decks.ts";
import { shuffledLevel1MonsterDeck } from "../catalogs/level-1-monster-deck.ts";
import { Deck, type RandomSource } from "../models/deck.ts";

export function createMonsterDecks(
  random: RandomSource = { nextFloat: () => Math.random() },
): MonsterDecks {
  const level2Deck = new Deck<string>(LEVEL_2_MONSTER_NAMES);
  level2Deck.shuffle(random);
  const monsterDecks: MonsterDecks = {
    1: shuffledLevel1MonsterDeck(random),
    2: level2Deck,
    3: new Deck<string>([]),
    4: new Deck<string>([]),
    5: new Deck<string>([]),
    6: new Deck<string>([]),
  };
  return monsterDecks;
}

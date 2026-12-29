import type { Level } from "../models/level.ts";
import { Deck, type RandomSource } from "../models/deck.ts";
import { shuffledLevel1MonsterDeck } from "./level-1-monster-deck.ts";

export type MonsterDecks = Record<Level, Deck<string>>;

export const LEVEL_2_MONSTER_NAMES = [
  "Evil Hero",
  "Ghouls",
  "Ghouls",
  "Giant Lizard",
  "Giant Spider",
  "Giant Spider",
  "Hobgoblins",
  "Cage Trap",
] as const;

export function shuffledMonsterDecks(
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

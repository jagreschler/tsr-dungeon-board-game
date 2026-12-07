import { Deck, type RandomSource } from "../models/deck.ts";

export const LEVEL_1_MONSTER_NAMES = [
  "Giant Lizard",
  "Giant Rats",
  "Giant Rats",
  "Goblins",
  "Goblins",
  "Hobgoblins",
  "Skeleton",
] as const;

export function shuffledLevel1MonsterDeck(
  random: RandomSource = { nextFloat: () => Math.random() },
): Deck<string> {
  const deck = new Deck<string>(LEVEL_1_MONSTER_NAMES);
  deck.shuffle(random);
  return deck;
}

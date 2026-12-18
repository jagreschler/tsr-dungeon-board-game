import type { Level } from "../models/level.ts";
import { Deck, type RandomSource } from "../models/deck.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import { treasureCards } from "./treasure-cards.ts";

export type TreasureDecks = Record<Level, Deck<TreasureCard>>;

export function shuffledTreasureDecks(
  random: RandomSource = { nextFloat: () => Math.random() },
): TreasureDecks {
  return {
    1: shuffled(1, random),
    2: shuffled(2, random),
    3: shuffled(3, random),
    4: shuffled(4, random),
    5: shuffled(5, random),
    6: shuffled(6, random),
  };
}

function shuffled(level: Level, random: RandomSource): Deck<TreasureCard> {
  const cards = treasureCards(level);
  const deck = new Deck<TreasureCard>(cards);
  deck.shuffle(random);
  return deck;
}

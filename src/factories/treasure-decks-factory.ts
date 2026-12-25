import {
  shuffledTreasureDecks,
  type TreasureDecks,
} from "../catalogs/treasure-decks.ts";
import { Deck } from "../models/deck.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import {
  readTreasureDecksFromStore,
  type TreasureDecksStore,
} from "../repositories/treasure-decks-repository.ts";

export function createTreasureDecks(
  store: TreasureDecksStore,
): TreasureDecks {
  const saved = readTreasureDecksFromStore(store);
  if (saved === undefined) {
    return shuffledTreasureDecks();
  }

  const treasureDecks: TreasureDecks = {
    1: new Deck<TreasureCard>(saved[1]),
    2: new Deck<TreasureCard>(saved[2]),
    3: new Deck<TreasureCard>(saved[3]),
    4: new Deck<TreasureCard>(saved[4]),
    5: new Deck<TreasureCard>(saved[5]),
    6: new Deck<TreasureCard>(saved[6]),
  };
  return treasureDecks;
}

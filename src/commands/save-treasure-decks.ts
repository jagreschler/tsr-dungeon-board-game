import type { GameContext } from "../contexts/game-context.ts";
import {
  writeTreasureDecksToStore,
  type StoredTreasureDecks,
} from "../repositories/treasure-decks-repository.ts";

export class SaveTreasureDecks {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const treasureDecks = this.gameContext.treasureDecks;
    const level1Deck = treasureDecks[1];
    const level2Deck = treasureDecks[2];
    const level3Deck = treasureDecks[3];
    const level4Deck = treasureDecks[4];
    const level5Deck = treasureDecks[5];
    const level6Deck = treasureDecks[6];
    const level1Cards = level1Deck.availableCards();
    const level2Cards = level2Deck.availableCards();
    const level3Cards = level3Deck.availableCards();
    const level4Cards = level4Deck.availableCards();
    const level5Cards = level5Deck.availableCards();
    const level6Cards = level6Deck.availableCards();
    const storedTreasureDecks: StoredTreasureDecks = {
      1: Array.from(level1Cards),
      2: Array.from(level2Cards),
      3: Array.from(level3Cards),
      4: Array.from(level4Cards),
      5: Array.from(level5Cards),
      6: Array.from(level6Cards),
    };
    const treasureDecksStore = this.gameContext.treasureDecksStore;
    writeTreasureDecksToStore(treasureDecksStore, storedTreasureDecks);
  }
}

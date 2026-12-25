import type { GameContext } from "../contexts/game-context.ts";
import type { Level } from "../models/level.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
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
    const storedTreasureDecks: StoredTreasureDecks = {
      1: this.availableCards(1),
      2: this.availableCards(2),
      3: this.availableCards(3),
      4: this.availableCards(4),
      5: this.availableCards(5),
      6: this.availableCards(6),
    };
    const treasureDecksStore = this.gameContext.treasureDecksStore;
    writeTreasureDecksToStore(treasureDecksStore, storedTreasureDecks);
  }

  private availableCards(level: Level): readonly TreasureCard[] {
    const treasureDeck = this.gameContext.treasureDecks[level];
    return treasureDeck.availableCards();
  }
}

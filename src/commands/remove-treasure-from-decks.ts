import type { GameContext } from "../contexts/game-context.ts";
import type { Level } from "../models/level.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import { TreasureInPlayQuery } from "../queries/treasure-in-play-query.ts";

export class RemoveTreasureFromDecks {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const treasureInPlayQuery = new TreasureInPlayQuery(this.gameContext);
    const cards = treasureInPlayQuery.call();
    for (const card of cards) {
      this.removeOneCopy(card);
    }
  }

  private removeOneCopy(card: TreasureCard): void {
    const treasureDecks = this.gameContext.treasureDecks;
    const levels: Level[] = [1, 2, 3, 4, 5, 6];
    for (const level of levels) {
      const deck = treasureDecks[level];
      const found = deck.find((deckCard) => {
        return deckCard.name === card.name && deckCard.gold === card.gold;
      });
      if (found === undefined) {
        continue;
      }
      deck.remove(found);
      return;
    }
  }
}

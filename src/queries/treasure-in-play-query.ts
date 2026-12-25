import type { GameContext } from "../contexts/game-context.ts";
import type { TreasureCard } from "../models/treasure-card.ts";

export class TreasureInPlayQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): TreasureCard[] {
    const heroTreasure = this.gameContext.heroTreasure;
    const heldCards = heroTreasure.heldCards();
    const droppedTreasure = this.gameContext.droppedTreasure;
    const droppedCards = droppedTreasure.droppedCards();
    const cards: TreasureCard[] = [];
    for (const card of heldCards) {
      cards.push(card);
    }
    for (const card of droppedCards) {
      cards.push(card);
    }
    return cards;
  }
}

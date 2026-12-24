import type { GameContext } from "../contexts/game-context.ts";
import { TreasureReclaimed } from "../events/treasure-reclaimed.ts";
import type { TreasureCard } from "../models/treasure-card.ts";

export class ReclaimDroppedTreasure {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(spaceIdentifier: string): void {
    const droppedTreasure = this.gameContext.droppedTreasure;
    const heroTreasure = this.gameContext.heroTreasure;
    const recovered = droppedTreasure.collect(spaceIdentifier);
    for (const card of recovered) {
      heroTreasure.receive(card);
    }
    if (recovered.length === 0) {
      return;
    }
    this.publishReclaimed(recovered);
  }

  private publishReclaimed(cards: readonly TreasureCard[]): void {
    const heroTreasure = this.gameContext.heroTreasure;
    const eventBus = this.gameContext.eventBus;
    const reclaimed = new TreasureReclaimed(cards, heroTreasure.goldTotal());
    eventBus.publish(reclaimed);
  }
}

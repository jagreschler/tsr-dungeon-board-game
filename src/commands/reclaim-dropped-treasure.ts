import type { GameContext } from "../contexts/game-context.ts";
import {
  type ReclaimedCard,
  TreasureReclaimed,
} from "../events/treasure-reclaimed.ts";
import type { TreasureCard } from "../models/treasure-card.ts";

export class ReclaimDroppedTreasure {
  constructor(private readonly gameContext: GameContext) {}

  execute(spaceIdentifier: string): void {
    const droppedTreasure = this.gameContext.droppedTreasure;
    const heroTreasure = this.gameContext.heroTreasure;
    const recovered = droppedTreasure.pickUpTreasure(spaceIdentifier);
    for (const card of recovered) {
      heroTreasure.receive(card);
    }
    if (recovered.length === 0) {
      return;
    }
    this.publishReclaimed(recovered);
  }

  private publishReclaimed(cards: readonly TreasureCard[]): void {
    const listed: ReclaimedCard[] = [];
    for (const card of cards) {
      listed.push({ name: card.name, gold: card.gold });
    }
    const heroTreasure = this.gameContext.heroTreasure;
    const eventBus = this.gameContext.eventBus;
    const reclaimed = new TreasureReclaimed(listed, heroTreasure.goldTotal());
    eventBus.publish(reclaimed);
  }
}

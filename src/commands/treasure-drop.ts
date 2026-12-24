import type { DroppedTreasure } from "../repositories/dropped-treasure.ts";
import type { HeroTreasure } from "../models/hero-treasure.ts";
import type { EventBus } from "../events/event-bus.ts";
import { TreasureDropped } from "../events/treasure-dropped.ts";

export type CardsDropped = "all" | "half" | "one";

export class TreasureDrop {
  private readonly heroTreasure: HeroTreasure;
  private readonly droppedTreasure: DroppedTreasure;
  private readonly eventBus: EventBus;

  constructor(
    heroTreasure: HeroTreasure,
    droppedTreasure: DroppedTreasure,
    eventBus: EventBus,
  ) {
    this.heroTreasure = heroTreasure;
    this.droppedTreasure = droppedTreasure;
    this.eventBus = eventBus;
  }

  call(cardsDropped: CardsDropped, spaceIdentifier: string): void {
    const held = this.heroTreasure.heldCards();
    const count = droppedCardCount(cardsDropped, held.length);
    const released = this.heroTreasure.surrenderCheapest(count);
    this.droppedTreasure.place(spaceIdentifier, released);
    if (released.length === 0) {
      return;
    }
    const goldTotal = this.heroTreasure.goldTotal();
    const dropped = new TreasureDropped(goldTotal);
    this.eventBus.publish(dropped);
  }
}

function droppedCardCount(
  cardsDropped: CardsDropped,
  heldCount: number,
): number {
  if (cardsDropped === "all") {
    return heldCount;
  }
  if (cardsDropped === "half") {
    return Math.ceil(heldCount / 2);
  }
  if (heldCount === 0) {
    return 0;
  }
  return 1;
}

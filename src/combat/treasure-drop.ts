import type { DroppedTreasure } from "../models/dropped-treasure.ts";
import type { HeroTreasure } from "../models/hero-treasure.ts";
import { TreasureDropped } from "../events/treasure-dropped.ts";

type CardsDropped = "all" | "half" | "one";

export class TreasureDrop {
  constructor(
    private readonly heroTreasure: HeroTreasure,
    private readonly droppedTreasure: DroppedTreasure,
    private readonly events: EventTarget,
  ) {}

  apply(cardsDropped: CardsDropped, spaceIdentifier: string): void {
    const held = this.heroTreasure.heldCards();
    const count = droppedCardCount(cardsDropped, held.length);
    const released = this.heroTreasure.surrenderCheapest(count);
    this.droppedTreasure.dropTreasure(spaceIdentifier, released);
    if (released.length === 0) {
      return;
    }
    this.events.dispatchEvent(
      new TreasureDropped(this.heroTreasure.goldTotal()),
    );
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

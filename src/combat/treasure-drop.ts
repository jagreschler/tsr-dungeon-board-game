import type { DroppedTreasure } from "../cards/dropped-treasure.ts";
import type { HeroTreasure } from "../cards/hero-treasure.ts";
import {
  EVENT_TREASURE_DROPPED,
  type TreasureDroppedDetail,
} from "../events/treasure-dropped.ts";
import {
  droppedCardCount,
  type CardsDropped,
} from "./monster-attack-reaction.ts";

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
    this.droppedTreasure.place(spaceIdentifier, released);
    if (released.length === 0) {
      return;
    }
    const detail: TreasureDroppedDetail = {
      goldTotal: this.heroTreasure.goldTotal(),
    };
    const dropped = new CustomEvent<TreasureDroppedDetail>(
      EVENT_TREASURE_DROPPED,
      { detail },
    );
    this.events.dispatchEvent(dropped);
  }
}

import type { TreasureCard } from "../models/treasure-card.ts";

export const EVENT_TREASURE_RECLAIMED = "TreasureReclaimed";

export class TreasureReclaimed extends Event {
  static readonly eventName = EVENT_TREASURE_RECLAIMED;

  constructor(
    readonly cards: readonly TreasureCard[],
    readonly goldTotal: number,
  ) {
    super(TreasureReclaimed.eventName);
  }
}

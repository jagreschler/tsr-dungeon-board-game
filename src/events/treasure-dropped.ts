export const EVENT_TREASURE_DROPPED = "TreasureDropped";

export class TreasureDropped extends Event {
  static readonly eventName = EVENT_TREASURE_DROPPED;

  constructor(readonly goldTotal: number) {
    super(TreasureDropped.eventName);
  }
}

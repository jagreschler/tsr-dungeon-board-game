export const EVENT_TREASURE_DROPPED = "TreasureDropped";

export class TreasureDropped extends Event {
  constructor(readonly goldTotal: number) {
    super(EVENT_TREASURE_DROPPED);
  }
}

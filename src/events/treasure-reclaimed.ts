export const EVENT_TREASURE_RECLAIMED = "TreasureReclaimed";

export type ReclaimedCard = {
  name: string;
  gold: number;
};

export class TreasureReclaimed extends Event {
  static readonly eventName = EVENT_TREASURE_RECLAIMED;

  constructor(
    readonly cards: readonly ReclaimedCard[],
    readonly goldTotal: number,
  ) {
    super(TreasureReclaimed.eventName);
  }
}

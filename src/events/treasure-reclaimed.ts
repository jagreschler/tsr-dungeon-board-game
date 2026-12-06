export const EVENT_TREASURE_RECLAIMED = "TreasureReclaimed";

export type ReclaimedCard = {
  name: string;
  gold: number;
};

export class TreasureReclaimed extends Event {
  constructor(
    readonly cards: readonly ReclaimedCard[],
    readonly goldTotal: number,
  ) {
    super(EVENT_TREASURE_RECLAIMED);
  }
}

export const EVENT_TREASURE_FOUND = "TreasureFound";

export class TreasureFound extends Event {
  constructor(
    readonly name: string,
    readonly gold: number,
    readonly goldTotal: number,
  ) {
    super(EVENT_TREASURE_FOUND);
  }
}

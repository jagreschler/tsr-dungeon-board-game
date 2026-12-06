export const EVENT_TREASURE_FOUND = "TreasureFound";

export class TreasureFound extends Event {
  static readonly eventName = EVENT_TREASURE_FOUND;

  constructor(
    readonly name: string,
    readonly gold: number,
    readonly goldTotal: number,
  ) {
    super(TreasureFound.eventName);
  }
}

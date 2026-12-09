export const EVENT_HERO_MOVED = "HeroMoved";

export type HeroMovedCause = "step" | "monsterAttack";

export class HeroMoved extends Event {
  static readonly eventName = EVENT_HERO_MOVED;

  constructor(
    readonly pieceIdentifier: string,
    readonly previousSpaceIdentifier: string,
    readonly spaceIdentifier: string,
    readonly cause: HeroMovedCause,
  ) {
    super(HeroMoved.eventName);
  }
}

export const EVENT_SPACE_LEFT = "SpaceLeft";

export type SpaceLeftCause = "step" | "monsterAttack";

export class SpaceLeft extends Event {
  static readonly eventName = EVENT_SPACE_LEFT;

  constructor(
    readonly spaceIdentifier: string,
    readonly cause: SpaceLeftCause,
  ) {
    super(SpaceLeft.eventName);
  }
}

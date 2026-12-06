export const EVENT_SPACE_LEFT = "SpaceLeft";

export type SpaceLeftCause = "step" | "monsterAttack";

export class SpaceLeft extends Event {
  constructor(
    readonly spaceIdentifier: string,
    readonly cause: SpaceLeftCause,
  ) {
    super(EVENT_SPACE_LEFT);
  }
}

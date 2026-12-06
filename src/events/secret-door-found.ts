export const EVENT_SECRET_DOOR_FOUND = "SecretDoorFound";

export class SecretDoorFound extends Event {
  constructor(
    readonly playerIdentifier: string,
    readonly roll: number,
    readonly fromSpaceIdentifier: string,
    readonly toSpaceIdentifier: string,
  ) {
    super(EVENT_SECRET_DOOR_FOUND);
  }
}

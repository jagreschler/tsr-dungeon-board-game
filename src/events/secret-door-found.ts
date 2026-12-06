export const EVENT_SECRET_DOOR_FOUND = "SecretDoorFound";

export class SecretDoorFound extends Event {
  static readonly eventName = EVENT_SECRET_DOOR_FOUND;

  constructor(
    readonly playerIdentifier: string,
    readonly roll: number,
    readonly fromSpaceIdentifier: string,
    readonly toSpaceIdentifier: string,
  ) {
    super(SecretDoorFound.eventName);
  }
}

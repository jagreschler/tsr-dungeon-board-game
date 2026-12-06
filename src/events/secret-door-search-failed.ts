export const EVENT_SECRET_DOOR_SEARCH_FAILED = "SecretDoorSearchFailed";

export class SecretDoorSearchFailed extends Event {
  constructor(
    readonly playerIdentifier: string,
    readonly roll: number,
    readonly fromSpaceIdentifier: string,
    readonly toSpaceIdentifier: string,
  ) {
    super(EVENT_SECRET_DOOR_SEARCH_FAILED);
  }
}

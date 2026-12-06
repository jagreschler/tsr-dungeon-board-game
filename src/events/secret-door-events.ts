export const EVENT_SECRET_DOOR_FOUND = "SecretDoorFound";
export const EVENT_SECRET_DOOR_SEARCH_FAILED = "SecretDoorSearchFailed";

export type SecretDoorRolledDetail = {
  playerIdentifier: string;
  roll: number;
  fromSpaceIdentifier: string;
  toSpaceIdentifier: string;
};

import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

export function copyDoor(door: SecretDoor): SecretDoor {
  const copy: SecretDoor = {
    fromSpaceIdentifier: door.fromSpaceIdentifier,
    toSpaceIdentifier: door.toSpaceIdentifier,
  };
  return copy;
}

export function listHasDoor(
  doors: readonly SecretDoor[],
  door: SecretDoor,
): boolean {
  return doors.some((found) => {
    return sameDoor(found, door);
  });
}

const DOOR_IDENTIFIER_SEPARATOR = "|";

export function secretDoorIdentifier(door: SecretDoor): string {
  const fromSpaceIdentifier = door.fromSpaceIdentifier;
  const toSpaceIdentifier = door.toSpaceIdentifier;
  if (fromSpaceIdentifier <= toSpaceIdentifier) {
    return fromSpaceIdentifier + DOOR_IDENTIFIER_SEPARATOR + toSpaceIdentifier;
  }
  return toSpaceIdentifier + DOOR_IDENTIFIER_SEPARATOR + fromSpaceIdentifier;
}

export function secretDoorFromIdentifier(
  identifier: string,
): SecretDoor | undefined {
  const splitAt = identifier.indexOf(DOOR_IDENTIFIER_SEPARATOR);
  if (splitAt <= 0) {
    return undefined;
  }
  const fromSpaceIdentifier = identifier.slice(0, splitAt);
  const rest = identifier.slice(splitAt + DOOR_IDENTIFIER_SEPARATOR.length);
  if (rest === "" || rest.includes(DOOR_IDENTIFIER_SEPARATOR) === true) {
    return undefined;
  }
  const door: SecretDoor = {
    fromSpaceIdentifier,
    toSpaceIdentifier: rest,
  };
  return door;
}

function sameDoor(left: SecretDoor, right: SecretDoor): boolean {
  const sameDirection =
    left.fromSpaceIdentifier === right.fromSpaceIdentifier &&
    left.toSpaceIdentifier === right.toSpaceIdentifier;
  const reverseDirection =
    left.fromSpaceIdentifier === right.toSpaceIdentifier &&
    left.toSpaceIdentifier === right.fromSpaceIdentifier;
  return sameDirection || reverseDirection;
}

import type { SecretDoor } from "../models/secret-door.ts";

const DOOR_IDENTIFIER_SEPARATOR = "|";

export class SecretDoorSerializer {
  serialize(door: SecretDoor): string {
    const fromSpaceIdentifier = door.fromSpaceIdentifier;
    const toSpaceIdentifier = door.toSpaceIdentifier;
    if (fromSpaceIdentifier <= toSpaceIdentifier) {
      return (
        fromSpaceIdentifier + DOOR_IDENTIFIER_SEPARATOR + toSpaceIdentifier
      );
    }
    return toSpaceIdentifier + DOOR_IDENTIFIER_SEPARATOR + fromSpaceIdentifier;
  }

  deserialize(identifier: string): SecretDoor | undefined {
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
}

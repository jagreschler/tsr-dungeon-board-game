import type { Board } from "../board/board.ts";
import type { CharacterClass } from "../models/character-class.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { characterFindsSecretDoor } from "./character-finds-secret-door.ts";
import type { Die } from "./die.ts";
import type { PlayerSecretDoorRecord } from "./player-secret-door-record.ts";

export type SecretDoorSearchResult = {
  roll: number;
  found: boolean;
  door: SecretDoor;
};

export function unfoundSecretDoorsBeside(
  board: Board,
  doors: PlayerSecretDoorRecord,
  spaceIdentifier: string,
): SecretDoor[] {
  const beside: SecretDoor[] = [];
  const seen = new Set<string>();

  for (const connection of board.connections) {
    if (connection.kind !== "secretDoor") {
      continue;
    }
    if (connection.fromSpaceIdentifier !== spaceIdentifier) {
      continue;
    }

    const door = {
      fromSpaceIdentifier: connection.fromSpaceIdentifier,
      toSpaceIdentifier: connection.toSpaceIdentifier,
    };
    if (doors.hasFound(door)) {
      continue;
    }
    if (doors.maySearch() === false) {
      continue;
    }

    const ends = [door.fromSpaceIdentifier, door.toSpaceIdentifier];
    ends.sort();
    const key = ends.join("|");
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    beside.push(door);
  }

  return beside;
}

export function searchSecretDoor(search: {
  board: Board;
  characterClass: CharacterClass;
  die: Die;
  doors: PlayerSecretDoorRecord;
  spaceIdentifier: string;
  door: SecretDoor;
}): SecretDoorSearchResult | undefined {
  const beside = unfoundSecretDoorsBeside(
    search.board,
    search.doors,
    search.spaceIdentifier,
  );
  const match = beside.find((candidate) => {
    return (
      candidate.fromSpaceIdentifier === search.door.fromSpaceIdentifier &&
      candidate.toSpaceIdentifier === search.door.toSpaceIdentifier
    );
  });
  if (match === undefined) {
    return undefined;
  }

  const roll = search.die.roll();
  const found = characterFindsSecretDoor(search.characterClass, roll);
  search.doors.recordSearch({ found, door: match });
  return { roll, found, door: match };
}

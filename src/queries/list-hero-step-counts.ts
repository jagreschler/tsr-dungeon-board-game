import type { Board } from "../board/board.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import type { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { listStepCounts } from "./list-spaces-a-hero-can-move-to.ts";

export function listHeroStepCounts(input: {
  board: Board;
  spaceIdentifier: string;
  secretDoors: SecretDoorDiscoveries;
  clearedRooms: ClearedRooms;
  turnHasEnded: boolean;
}): Map<string, number> {
  if (input.turnHasEnded === true) {
    return new Map();
  }

  const usableSecretDoors = input.secretDoors.usable();
  const clearedRoomIdentifiers = input.clearedRooms.spaceIdentifiers();
  const stepCounts = listStepCounts(
    input.board,
    input.spaceIdentifier,
    usableSecretDoors,
    [],
    clearedRoomIdentifiers,
  );
  return stepCounts;
}

import type { Board } from "../models/board.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export function everySecretDoor(board: Board): SecretDoor[] {
  const doors: SecretDoor[] = [];

  for (const connection of board.connections) {
    if (connection.kind === "secretDoor") {
      doors.push({
        fromSpaceIdentifier: connection.fromSpaceIdentifier,
        toSpaceIdentifier: connection.toSpaceIdentifier,
      });
    }
  }

  return doors;
}

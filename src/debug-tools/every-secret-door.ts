import type { Board } from "../board/board.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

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

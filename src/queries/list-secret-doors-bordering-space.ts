import type { Board } from "../board/board.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

export class ListSecretDoorsBorderingSpace {
  private readonly board: Board;

  constructor(gameContext: GameContext) {
    this.board = gameContext.board;
  }

  execute(spaceIdentifier: string): SecretDoor[] {
    const beside: SecretDoor[] = [];
    const seen = new Set<string>();

    for (const connection of this.board.connections) {
      if (connection.kind !== "secretDoor") {
        continue;
      }
      if (connection.fromSpaceIdentifier !== spaceIdentifier) {
        continue;
      }

      const door: SecretDoor = {
        fromSpaceIdentifier: connection.fromSpaceIdentifier,
        toSpaceIdentifier: connection.toSpaceIdentifier,
      };
      const ends = [door.fromSpaceIdentifier, door.toSpaceIdentifier];
      ends.sort();
      const key = ends.join("|");
      if (seen.has(key) === true) {
        continue;
      }
      seen.add(key);
      beside.push(door);
    }

    return beside;
  }
}

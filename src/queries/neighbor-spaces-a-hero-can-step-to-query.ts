import type { Board } from "../models/board.ts";
import type { Connection } from "../models/connection.ts";
import { SpaceQuery } from "./space-query.ts";
import type { Space } from "../models/space.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export class NeighborSpacesAHeroCanStepToQuery {
  private readonly board: Board;

  constructor(board: Board) {
    this.board = board;
  }

  call(
    spaceIdentifier: string,
    foundSecretDoors: readonly SecretDoor[],
  ): Space[] {
    const neighbors: Space[] = [];
    for (const connection of this.board.connections) {
      if (connection.fromSpaceIdentifier !== spaceIdentifier) {
        continue;
      }
      const mayStep = this.heroMayStepAlong(connection, foundSecretDoors);
      if (mayStep === false) {
        continue;
      }
      const spaceQuery = new SpaceQuery(this.board);
      const neighbor = spaceQuery.call(connection.toSpaceIdentifier);
      if (neighbor !== undefined) {
        neighbors.push(neighbor);
      }
    }
    return neighbors;
  }

  private heroMayStepAlong(
    connection: Connection,
    foundSecretDoors: readonly SecretDoor[],
  ): boolean {
    if (connection.kind === "secretDoor") {
      return this.partyHasFoundSecretDoor(foundSecretDoors, connection);
    }
    return true;
  }

  private partyHasFoundSecretDoor(
    foundSecretDoors: readonly SecretDoor[],
    connection: Connection,
  ): boolean {
    for (const found of foundSecretDoors) {
      const sameDirection =
        found.fromSpaceIdentifier === connection.fromSpaceIdentifier &&
        found.toSpaceIdentifier === connection.toSpaceIdentifier;
      const reverseDirection =
        found.fromSpaceIdentifier === connection.toSpaceIdentifier &&
        found.toSpaceIdentifier === connection.fromSpaceIdentifier;
      if (sameDirection === true || reverseDirection === true) {
        return true;
      }
    }
    return false;
  }
}

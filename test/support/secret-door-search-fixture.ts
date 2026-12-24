import { buildBoard } from "../../src/factories/board-factory.ts";
import type { Board } from "../../src/models/board.ts";
import { createConnection } from "../../src/factories/connection-factory.ts";
import { createSpace } from "../../src/factories/space-factory.ts";
import type { Die } from "../../src/models/die.ts";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { NeighborSpacesAHeroCanStepToQuery } from "../../src/queries/neighbor-spaces-a-hero-can-step-to-query.ts";
import type { DoorStore } from "../../src/repositories/secret-door-discoverers-repository.ts";

export const SECRET_DOOR: SecretDoor = {
  fromSpaceIdentifier: "hall",
  toSpaceIdentifier: "nook",
};

export class FixedDie implements Die {
  constructor(private readonly face: number) {}

  roll(): number {
    return this.face;
  }
}

export class MemoryDoorStore implements DoorStore {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    const value = this.values.get(key);
    if (value === undefined) {
      return null;
    }
    return value;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

export function hallAndNook(): Board {
  return buildBoard(
    [createSpace("hall", "corridor"), createSpace("nook", "corridor")],
    [createConnection("hall", "nook", "secretDoor")],
  );
}

export function canStepIntoNook(
  board: Board,
  foundSecretDoors: readonly SecretDoor[],
): boolean {
  const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(board);
  const neighbors = neighborSpacesQuery.call("hall", foundSecretDoors);
  return neighbors.some((space) => {
    return space.identifier === "nook";
  });
}

import { describe, expect, it } from "vitest";
import type { Board } from "../../src/board/board.ts";
import { SecretDoorDiscoveries } from "../../src/secret-doors/secret-door-discoveries.ts";
import {
  canStepIntoNook,
  hallAndNook,
  MemoryDoorStore,
} from "../../src/test-support/secret-door-search-fixture.ts";
import { SECRET_DOOR_DISCOVERERS_STORAGE_KEY } from "../../src/repositories/secret-door-discoverers-repository.ts";

describe("a secret-door discoverers save", () => {
  it("starts with no discovered doors when the save is missing, corrupt, or old", () => {
    const board = hallAndNook();
    const missing = new MemoryDoorStore();
    expect(heroCanEnterTheNook(board, missing)).toBe(false);

    const corrupt = new MemoryDoorStore();
    corrupt.setItem(SECRET_DOOR_DISCOVERERS_STORAGE_KEY, "{");
    expect(heroCanEnterTheNook(board, corrupt)).toBe(false);

    const oldFormat = new MemoryDoorStore();
    oldFormat.setItem(
      SECRET_DOOR_DISCOVERERS_STORAGE_KEY,
      '{"players":{"hero":{"usable":[{"fromSpaceIdentifier":"hall","toSpaceIdentifier":"nook"}]}}}',
    );
    expect(heroCanEnterTheNook(board, oldFormat)).toBe(false);
  });
});

function heroCanEnterTheNook(board: Board, store: MemoryDoorStore): boolean {
  const hero = SecretDoorDiscoveries.open("hero", { doorStore: store });
  return canStepIntoNook(board, hero.usable());
}

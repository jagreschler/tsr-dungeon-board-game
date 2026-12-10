import { describe, expect, it } from "vitest";
import type { Board } from "../../src/board/board.ts";
import { FairDie } from "../../src/models/die.ts";
import { SecretDoorDiscoveries } from "../../src/models/secret-door-discoveries.ts";
import { SECRET_DOOR_DISCOVERERS_STORAGE_KEY } from "../../src/repositories/secret-door-discoverers-repository.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  canStepIntoNook,
  hallAndNook,
  MemoryDoorStore,
} from "../../src/test-support/secret-door-search-fixture.ts";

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
  const die = new FairDie();
  const gameContext = buildGameContextForTest(die, { doorStore: store });
  const found = gameContext.secretDoorsFound;
  const hero = SecretDoorDiscoveries.open("hero", found);
  const turn = gameContext.turn;
  return canStepIntoNook(board, hero.usable(turn));
}

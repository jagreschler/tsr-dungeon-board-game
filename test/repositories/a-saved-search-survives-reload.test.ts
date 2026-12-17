import { describe, expect, it } from "vitest";
import { SearchSecretDoor } from "../../src/commands/search-secret-door.ts";
import { FairDie } from "../../src/models/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  FixedDie,
  hallAndNook,
  MemoryDoorStore,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("a saved secret-door search", () => {
  it("is still that player's door after a reload", () => {
    const store = new MemoryDoorStore();
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board,
      doorStore: store,
    });

    const searchSecretDoorCommand = new SearchSecretDoor(gameContext);
    searchSecretDoorCommand.call({
      characterClass: "hero",
      die: new FixedDie(2),
      pieceIdentifier: "hero",
      spaceIdentifier: "hall",
      door: SECRET_DOOR,
    });

    const reloaded = buildGameContextForTest(new FairDie(), {
      doorStore: store,
    });
    const loaded = reloaded.secretDoorsFound;
    expect(loaded.hasFound("hero", SECRET_DOOR)).toBe(true);
    expect(loaded.hasFound("elf", SECRET_DOOR)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { FairDie } from "../../src/models/die.ts";
import { writeSecretDoorDiscoverersToStore } from "../../src/repositories/secret-door-discoverers-repository.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  MemoryDoorStore,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("a recorded secret door find", () => {
  it("is still that player's door after a reload", () => {
    const store = new MemoryDoorStore();
    const gameContext = buildGameContextForTest(new FairDie(), {
      doorStore: store,
    });
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    writeSecretDoorDiscoverersToStore(store, found.discoverers);

    const reloaded = buildGameContextForTest(new FairDie(), {
      doorStore: store,
    });
    const loaded = reloaded.secretDoorsFound;
    expect(loaded.hasFound("hero", SECRET_DOOR)).toBe(true);
    expect(loaded.hasFound("elf", SECRET_DOOR)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  MemoryDoorStore,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("recording a secret door find", () => {
  it("keeps the door for that player and not for anyone else", () => {
    const store = new MemoryDoorStore();
    const gameContext = buildGameContextForTest(new FairDie(), {
      doorStore: store,
    });
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    found.recordFound("hero", SECRET_DOOR);

    const foundByHero = found.doorsFoundBy("hero");
    expect(found.hasFound("hero", SECRET_DOOR)).toBe(true);
    expect(found.hasFound("elf", SECRET_DOOR)).toBe(false);
    expect(foundByHero.length).toBe(1);
  });
});

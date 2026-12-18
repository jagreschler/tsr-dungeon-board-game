import { describe, expect, it } from "vitest";
import { includesDoor } from "../../src/models/secret-door-list.ts";
import { UsableSecretDoors } from "../../src/queries/usable-secret-doors.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a secret door found on an earlier turn", () => {
  it("is usable", () => {
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    const query = new UsableSecretDoors(gameContext);

    const usable = query.call("hero");

    expect(includesDoor(usable, SECRET_DOOR)).toBe(true);
  });
});

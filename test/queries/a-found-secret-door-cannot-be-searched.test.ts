import { describe, expect, it } from "vitest";
import { CanSearchSecretDoorQuery } from "../../src/queries/can-search-secret-door-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a secret door the hero already found", () => {
  it("cannot be searched", () => {
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    const query = new CanSearchSecretDoorQuery(gameContext);

    const canSearch = query.call("hero", SECRET_DOOR);

    expect(canSearch).toBe(false);
  });
});

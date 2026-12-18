import { describe, expect, it } from "vitest";
import { CanSearchSecretDoorQuery } from "../../src/queries/can-search-secret-door-query.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../support/secret-door-search-fixture.ts";

describe("an open turn", () => {
  it("can search an unfound secret door", () => {
    const gameContext = buildGameContextForTest();
    const query = new CanSearchSecretDoorQuery(gameContext);

    const canSearch = query.call("hero", SECRET_DOOR);

    expect(canSearch).toBe(true);
  });
});

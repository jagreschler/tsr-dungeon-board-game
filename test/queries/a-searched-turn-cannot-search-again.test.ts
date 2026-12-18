import { describe, expect, it } from "vitest";
import { CanSearchSecretDoorQuery } from "../../src/queries/can-search-secret-door-query.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../support/secret-door-search-fixture.ts";

describe("a turn that already searched", () => {
  it("cannot search a secret door again", () => {
    const gameContext = buildGameContextForTest();
    const turn = gameContext.turn;
    turn.searchedForSecretDoors = true;
    const query = new CanSearchSecretDoorQuery(gameContext);

    const canSearch = query.call("hero", SECRET_DOOR);

    expect(canSearch).toBe(false);
  });
});

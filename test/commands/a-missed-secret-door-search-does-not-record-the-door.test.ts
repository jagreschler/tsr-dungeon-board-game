import { describe, expect, it } from "vitest";
import { SaveSecretDoorSearch } from "../../src/commands/save-secret-door-search.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a missed secret door search", () => {
  it("marks the turn searched and does not record the door", () => {
    const gameContext = buildGameContextForTest();
    const command = new SaveSecretDoorSearch(gameContext);

    command.call("hero", { found: false, door: SECRET_DOOR });

    const turn = gameContext.turn;
    const found = gameContext.secretDoorsFound;
    expect(turn.searchedForSecretDoors).toBe(true);
    expect(found.hasFound("hero", SECRET_DOOR)).toBe(false);
    expect(turn.secretDoorsFoundThisTurn).toEqual([]);
  });
});

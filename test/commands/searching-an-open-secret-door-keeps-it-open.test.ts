import { describe, expect, it } from "vitest";
import { SaveSecretDoorSearch } from "../../src/commands/save-secret-door-search.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a secret door that is already usable", () => {
  it("stays usable when it is searched again", () => {
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    const command = new SaveSecretDoorSearch(gameContext);

    command.call("hero", { found: true, door: SECRET_DOOR });

    const turn = gameContext.turn;
    expect(turn.searchedForSecretDoors).toBe(true);
    expect(found.hasFound("hero", SECRET_DOOR)).toBe(true);
    expect(turn.secretDoorsFoundThisTurn).toEqual([]);
  });
});

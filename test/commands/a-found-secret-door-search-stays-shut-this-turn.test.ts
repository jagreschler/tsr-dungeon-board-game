import { describe, expect, it } from "vitest";
import { SaveSecretDoorSearch } from "../../src/commands/save-secret-door-search.ts";
import { includesDoor } from "../../src/models/secret-door-list.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a successful secret door search", () => {
  it("marks the turn searched and keeps the find shut until next turn", () => {
    const gameContext = buildGameContextForTest();
    const command = new SaveSecretDoorSearch(gameContext);

    command.call("hero", { found: true, door: SECRET_DOOR });

    const turn = gameContext.turn;
    const found = gameContext.secretDoorsFound;
    const foundThisTurn = turn.secretDoorsFoundThisTurn;
    expect(turn.searchedForSecretDoors).toBe(true);
    expect(found.hasFound("hero", SECRET_DOOR)).toBe(true);
    expect(includesDoor(foundThisTurn, SECRET_DOOR)).toBe(true);
  });
});

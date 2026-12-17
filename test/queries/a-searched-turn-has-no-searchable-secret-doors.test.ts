import { describe, expect, it } from "vitest";
import { SearchableSecretDoors } from "../../src/queries/searchable-secret-doors.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a turn that already searched", () => {
  it("has no searchable secret doors", () => {
    const gameContext = buildGameContextForTest();
    const turn = gameContext.turn;
    turn.searchedForSecretDoors = true;
    const query = new SearchableSecretDoors(gameContext);

    const searchable = query.call("hero", [SECRET_DOOR]);

    expect(searchable).toEqual([]);
  });
});

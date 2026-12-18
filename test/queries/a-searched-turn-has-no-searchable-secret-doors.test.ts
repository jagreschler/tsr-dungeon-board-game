import { describe, expect, it } from "vitest";
import { SearchableSecretDoorsQuery } from "../../src/queries/searchable-secret-doors-query.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../support/secret-door-search-fixture.ts";

describe("a turn that already searched", () => {
  it("has no searchable secret doors", () => {
    const gameContext = buildGameContextForTest();
    const turn = gameContext.turn;
    turn.searchedForSecretDoors = true;
    const query = new SearchableSecretDoorsQuery(gameContext);

    const searchable = query.call("hero", [SECRET_DOOR]);

    expect(searchable).toEqual([]);
  });
});

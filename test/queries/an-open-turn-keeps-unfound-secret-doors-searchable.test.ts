import { describe, expect, it } from "vitest";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { SearchableSecretDoorsQuery } from "../../src/queries/searchable-secret-doors-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

function anotherDoor(): SecretDoor {
  const door: SecretDoor = {
    fromSpaceIdentifier: "landing",
    toSpaceIdentifier: "alcove",
  };
  return door;
}

describe("an open turn", () => {
  it("keeps unfound secret doors searchable", () => {
    const gameContext = buildGameContextForTest();
    const query = new SearchableSecretDoorsQuery(gameContext);
    const doors = [SECRET_DOOR, anotherDoor()];

    const searchable = query.call("hero", doors);

    expect(searchable).toEqual(doors);
  });
});

import { describe, expect, it } from "vitest";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { SearchableSecretDoors } from "../../src/queries/searchable-secret-doors.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

function anotherDoor(): SecretDoor {
  const door: SecretDoor = {
    fromSpaceIdentifier: "landing",
    toSpaceIdentifier: "alcove",
  };
  return door;
}

describe("a secret door the hero already found", () => {
  it("is not searchable", () => {
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    const query = new SearchableSecretDoors(gameContext);
    const stillClosed = anotherDoor();

    const searchable = query.call("hero", [SECRET_DOOR, stillClosed]);

    expect(searchable).toEqual([stillClosed]);
  });
});

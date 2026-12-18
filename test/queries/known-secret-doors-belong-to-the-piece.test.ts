import { describe, expect, it } from "vitest";
import { includesDoor } from "../../src/models/secret-door.ts";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { KnownSecretDoorsQuery } from "../../src/queries/known-secret-doors-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

function elfDoor(): SecretDoor {
  const door: SecretDoor = {
    fromSpaceIdentifier: "landing",
    toSpaceIdentifier: "alcove",
  };
  return door;
}

describe("known secret doors", () => {
  it("lists only the doors that piece found", () => {
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    const other = elfDoor();
    found.recordFound("elf", other);
    const query = new KnownSecretDoorsQuery(gameContext);

    const known = query.call("hero");

    expect(includesDoor(known, SECRET_DOOR)).toBe(true);
    expect(includesDoor(known, other)).toBe(false);
  });
});

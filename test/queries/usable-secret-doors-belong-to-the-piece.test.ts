import { describe, expect, it } from "vitest";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { includesDoor } from "../../src/models/secret-door.ts";
import { UsableSecretDoorsQuery } from "../../src/queries/usable-secret-doors-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

function elfDoor(): SecretDoor {
  const door: SecretDoor = {
    fromSpaceIdentifier: "landing",
    toSpaceIdentifier: "alcove",
  };
  return door;
}

describe("usable secret doors", () => {
  it("lists only the doors that piece found", () => {
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    const other = elfDoor();
    found.recordFound("elf", other);
    const query = new UsableSecretDoorsQuery(gameContext);

    const usable = query.call("hero");

    expect(includesDoor(usable, SECRET_DOOR)).toBe(true);
    expect(includesDoor(usable, other)).toBe(false);
  });
});

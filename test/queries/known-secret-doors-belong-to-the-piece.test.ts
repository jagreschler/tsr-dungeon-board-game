import { describe, expect, it } from "vitest";
import { listHasDoor } from "../../src/models/secret-door-list.ts";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { KnownSecretDoors } from "../../src/queries/known-secret-doors.ts";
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
    const query = new KnownSecretDoors(gameContext);

    const known = query.call("hero");

    expect(listHasDoor(known, SECRET_DOOR)).toBe(true);
    expect(listHasDoor(known, other)).toBe(false);
  });
});

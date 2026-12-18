import { describe, expect, it } from "vitest";
import { copyDoor, includesDoor } from "../../src/models/secret-door-list.ts";
import type { SecretDoor } from "../../src/models/secret-door.ts";
import { KnownSecretDoors } from "../../src/queries/known-secret-doors.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

function earlierDoor(): SecretDoor {
  const door: SecretDoor = {
    fromSpaceIdentifier: "landing",
    toSpaceIdentifier: "alcove",
  };
  return door;
}

describe("known secret doors", () => {
  it("lists every door that piece found, including one found this turn", () => {
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    const earlier = earlierDoor();
    found.recordFound("hero", earlier);
    found.recordFound("hero", SECRET_DOOR);
    const turn = gameContext.turn;
    turn.secretDoorsFoundThisTurn.push(copyDoor(SECRET_DOOR));
    const query = new KnownSecretDoors(gameContext);

    const known = query.call("hero");

    expect(includesDoor(known, earlier)).toBe(true);
    expect(includesDoor(known, SECRET_DOOR)).toBe(true);
  });
});

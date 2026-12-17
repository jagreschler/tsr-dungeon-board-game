import { describe, expect, it } from "vitest";
import { copyDoor } from "../../src/models/secret-door-list.ts";
import { UsableSecretDoors } from "../../src/queries/usable-secret-doors.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { SECRET_DOOR } from "../../src/test-support/secret-door-search-fixture.ts";

describe("a secret door found this turn", () => {
  it("is not usable yet", () => {
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    found.recordFound("hero", SECRET_DOOR);
    const turn = gameContext.turn;
    turn.secretDoorsFoundThisTurn.push(copyDoor(SECRET_DOOR));
    const query = new UsableSecretDoors(gameContext);

    const usable = query.call("hero");

    expect(usable).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";
import { SecretDoorDiscoveries } from "../../src/models/secret-door-discoveries.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  canStepIntoNook,
  hallAndNook,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("secret door search", () => {
  it("keeps an unfound secret door closed", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest();
    const found = gameContext.secretDoorsFound;
    const doors = SecretDoorDiscoveries.open("hero", found);

    const turn = gameContext.turn;
    expect(canStepIntoNook(board, doors.usable(turn))).toBe(false);
  });
});

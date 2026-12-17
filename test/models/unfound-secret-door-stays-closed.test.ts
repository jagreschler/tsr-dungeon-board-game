import { describe, expect, it } from "vitest";
import { UsableSecretDoors } from "../../src/queries/usable-secret-doors.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  canStepIntoNook,
  hallAndNook,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("secret door search", () => {
  it("keeps an unfound secret door closed", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest();
    const usableSecretDoorsQuery = new UsableSecretDoors(gameContext);

    const usable = usableSecretDoorsQuery.call("hero");

    expect(canStepIntoNook(board, usable)).toBe(false);
  });
});

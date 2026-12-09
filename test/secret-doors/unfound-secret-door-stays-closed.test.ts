import { describe, expect, it } from "vitest";
import { PlayerSecretDoorRecord } from "../../src/secret-doors/player-secret-door-record.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  canStepIntoNook,
  hallAndNook,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("secret door search", () => {
  it("keeps an unfound secret door closed", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest();
    const doors = PlayerSecretDoorRecord.open("hero", gameContext);

    expect(canStepIntoNook(board, doors.usable())).toBe(false);
  });
});

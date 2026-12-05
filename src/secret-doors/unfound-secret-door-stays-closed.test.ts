import { describe, expect, it } from "vitest";
import { PlayerSecretDoors } from "./player-secret-doors.ts";
import {
  canStepIntoNook,
  hallAndNook,
} from "./secret-door-search-fixture.ts";

describe("secret door search", () => {
  it("keeps an unfound secret door closed", () => {
    const board = hallAndNook();
    const doors = PlayerSecretDoors.open("hero", {});

    expect(canStepIntoNook(board, doors.usable())).toBe(false);
  });
});

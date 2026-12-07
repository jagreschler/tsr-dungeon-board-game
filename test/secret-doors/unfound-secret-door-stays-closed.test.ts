import { describe, expect, it } from "vitest";
import { SecretDoorDiscoveries } from "../../src/secret-doors/secret-door-discoveries.ts";
import {
  canStepIntoNook,
  hallAndNook,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("secret door search", () => {
  it("keeps an unfound secret door closed", () => {
    const board = hallAndNook();
    const doors = SecretDoorDiscoveries.open("hero", {});

    expect(canStepIntoNook(board, doors.usable())).toBe(false);
  });
});

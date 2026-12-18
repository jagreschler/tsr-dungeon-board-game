import { describe, expect, it } from "vitest";
import { UsableSecretDoorsQuery } from "../../src/queries/usable-secret-doors-query.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import {
  canStepIntoNook,
  hallAndNook,
} from "../support/secret-door-search-fixture.ts";

describe("secret door search", () => {
  it("keeps an unfound secret door closed", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest();
    const usableSecretDoorsQuery = new UsableSecretDoorsQuery(gameContext);

    const usable = usableSecretDoorsQuery.call("hero");

    expect(canStepIntoNook(board, usable)).toBe(false);
  });
});

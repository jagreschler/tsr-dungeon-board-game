import { describe, expect, it } from "vitest";
import { PieceLocationQuery } from "../../src/queries/piece-location-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("an unplaced piece", () => {
  it("has no space", () => {
    const gameContext = buildGameContextForTest();
    const findPieceLocationQuery = new PieceLocationQuery(gameContext);

    const spaceIdentifier = findPieceLocationQuery.call("pawn");

    expect(spaceIdentifier).toBe(undefined);
  });
});

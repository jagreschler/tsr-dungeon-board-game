import { describe, expect, it } from "vitest";
import { FindPieceLocation } from "../../src/queries/find-piece-location.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("an unplaced piece", () => {
  it("has no space", () => {
    const gameContext = buildGameContextForTest();
    const findPieceLocationQuery = new FindPieceLocation(gameContext);

    const spaceIdentifier = findPieceLocationQuery.execute("pawn");

    expect(spaceIdentifier).toBe(undefined);
  });
});

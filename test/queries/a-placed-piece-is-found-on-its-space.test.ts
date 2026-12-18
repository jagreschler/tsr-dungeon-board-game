import { describe, expect, it } from "vitest";
import { ChangePieceLocation } from "../../src/commands/change-piece-location.ts";
import { PieceLocationQuery } from "../../src/queries/piece-location-query.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("a placed piece", () => {
  it("is found on its space", () => {
    const gameContext = buildGameContextForTest();
    const changePieceLocationCommand = new ChangePieceLocation(gameContext);
    const events = new EventTarget();
    changePieceLocationCommand.call("pawn", "hall", events, "step");
    const findPieceLocationQuery = new PieceLocationQuery(gameContext);

    const spaceIdentifier = findPieceLocationQuery.call("pawn");

    expect(spaceIdentifier).toBe("hall");
  });
});

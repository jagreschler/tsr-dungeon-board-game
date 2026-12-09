import { describe, expect, it } from "vitest";
import { ChangePieceLocation } from "../../src/commands/change-piece-location.ts";
import { FindPieceLocation } from "../../src/queries/find-piece-location.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("a placed piece", () => {
  it("is found on its space", () => {
    const gameContext = buildGameContextForTest();
    const changePieceLocationCommand = new ChangePieceLocation(gameContext);
    const events = new EventTarget();
    changePieceLocationCommand.execute("pawn", "hall", events, "step");
    const findPieceLocationQuery = new FindPieceLocation(gameContext);

    const spaceIdentifier = findPieceLocationQuery.execute("pawn");

    expect(spaceIdentifier).toBe("hall");
  });
});

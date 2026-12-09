import { describe, expect, it } from "vitest";
import { ChangePieceLocation } from "../../src/commands/change-piece-location.ts";
import { HeroMoved } from "../../src/events/hero-moved.ts";
import {
  readBoardPositionsFromStore,
  writeBoardPositionsToStore,
} from "../../src/repositories/board-position-repository.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("moving a piece", () => {
  it("announces the old space and the new space", () => {
    const gameContext = buildGameContextForTest(new FairDie());
    writeBoardPositionsToStore(gameContext.boardPositionStore, {
      pawn: "hall",
    });
    const events = new EventTarget();
    let moved: HeroMoved | undefined;
    events.addEventListener(HeroMoved.eventName, (event) => {
      if ((event instanceof HeroMoved) === false) {
        return;
      }
      moved = event;
    });
    const changePieceLocationCommand = new ChangePieceLocation(gameContext);

    changePieceLocationCommand.execute("pawn", "gate", events, "step");

    const positions = readBoardPositionsFromStore(gameContext.boardPositionStore);
    expect(positions.pawn).toBe("gate");
    expect(moved === undefined).toBe(false);
    if (moved === undefined) {
      return;
    }
    expect(moved.previousSpaceIdentifier).toBe("hall");
    expect(moved.spaceIdentifier).toBe("gate");
    expect(moved.cause).toBe("step");
  });
});

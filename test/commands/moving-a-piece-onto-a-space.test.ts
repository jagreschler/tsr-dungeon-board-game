import { describe, expect, it } from "vitest";
import { MoveHero } from "../../src/commands/move-hero.ts";
import { PlayChanged } from "../../src/events/play-changed.ts";
import { SpaceLeft } from "../../src/events/space-left.ts";
import {
  readBoardPositionsFromStore,
  writeBoardPositionsToStore,
} from "../../src/repositories/board-position-repository.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("moving a piece", () => {
  it("records the new space and asks the board to draw again", () => {
    const gameContext = buildGameContextForTest(new FairDie());
    writeBoardPositionsToStore(gameContext.boardPositionStore, {
      pawn: "hall",
    });
    const events = new EventTarget();
    let drawnAgain = false;
    let left: SpaceLeft | undefined;
    events.addEventListener(PlayChanged.eventName, () => {
      drawnAgain = true;
    });
    events.addEventListener(SpaceLeft.eventName, (event) => {
      if ((event instanceof SpaceLeft) === false) {
        return;
      }
      left = event;
    });
    const moveHeroCommand = new MoveHero(gameContext);

    moveHeroCommand.execute("pawn", "gate", events);

    const positions = readBoardPositionsFromStore(gameContext.boardPositionStore);
    expect(positions.pawn).toBe("gate");
    expect(drawnAgain).toBe(true);
    expect(left === undefined).toBe(false);
    if (left === undefined) {
      return;
    }
    expect(left.spaceIdentifier).toBe("hall");
    expect(left.cause).toBe("monsterAttack");
  });
});

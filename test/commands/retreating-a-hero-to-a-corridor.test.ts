import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { findSpace } from "../../src/board/find-space.ts";
import { RetreatHeroToCorridor } from "../../src/commands/retreat-hero-to-corridor.ts";
import {
  readBoardPositionsFromStore,
  writeBoardPositionsToStore,
} from "../../src/repositories/board-position-repository.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { reachableMonsterRoom } from "../../src/test-support/reachable-monster-room.ts";

describe("retreating a lightly wounded hero", () => {
  it("moves the hero out of the room into a corridor", () => {
    const roomIdentifier = reachableMonsterRoom();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    writeBoardPositionsToStore(gameContext.boardPositionStore, {
      hero: roomIdentifier,
    });
    const events = new EventTarget();
    const retreatHeroToCorridorCommand = new RetreatHeroToCorridor(gameContext);

    retreatHeroToCorridorCommand.execute(
      roomIdentifier,
      "hero",
      () => [],
      events,
    );

    const positions = readBoardPositionsFromStore(gameContext.boardPositionStore);
    const destination = positions.hero ?? "";
    const space = findSpace(dungeonBoard, destination);
    expect(destination === roomIdentifier).toBe(false);
    expect(space?.kind).toBe("corridor");
  });
});

import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { RetreatHeroToCorridor } from "../../src/commands/retreat-hero-to-corridor.ts";
import { FairDie } from "../../src/models/die.ts";
import {
  readBoardPositionsFromStore,
  writeBoardPositionsToStore,
} from "../../src/repositories/board-position-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { reachableMonsterRoom } from "../support/reachable-monster-room.ts";

describe("retreating a lightly wounded hero", () => {
  it("moves the hero out of the room into a corridor", () => {
    const roomIdentifier = reachableMonsterRoom();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    writeBoardPositionsToStore(gameContext.boardPositionStore, {
      hero: roomIdentifier,
    });
    const retreatHeroToCorridorCommand = new RetreatHeroToCorridor(gameContext);

    retreatHeroToCorridorCommand.call(
      roomIdentifier,
      "hero",
      () => [],
    );

    const positions = readBoardPositionsFromStore(gameContext.boardPositionStore);
    const destination = positions.hero ?? "";
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(destination);
    expect(destination === roomIdentifier).toBe(false);
    expect(space?.kind).toBe("corridor");
  });
});

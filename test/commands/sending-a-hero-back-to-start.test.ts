import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { SendHeroToStart } from "../../src/commands/send-hero-to-start.ts";
import { FairDie } from "../../src/models/die.ts";
import { readBoardPositionsFromStore } from "../../src/repositories/board-position-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

describe("sending a hero to Start", () => {
  it("moves the hero onto the start space", () => {
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    const sendHeroToStartCommand = new SendHeroToStart(gameContext);

    sendHeroToStartCommand.call("hero");

    const positions = readBoardPositionsFromStore(gameContext.boardPositionStore);
    let heroSpaceIdentifier = "";
    if (positions.hero !== undefined) {
      heroSpaceIdentifier = positions.hero;
    }
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(heroSpaceIdentifier);
    expect(space === undefined).toBe(false);
    if (space === undefined) {
      return;
    }
    expect(space.isStart).toBe(true);
  });
});

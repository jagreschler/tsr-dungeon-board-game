import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { SendHeroToStartListener } from "../../src/event-handlers/send-hero-to-start-listener.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import { FairDie } from "../../src/models/die.ts";
import { readBoardPositionsFromStore } from "../../src/repositories/board-position-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { reachableMonsterRoom } from "../support/reachable-monster-room.ts";

describe("a killed hero", () => {
  it("goes back to Start", () => {
    const roomIdentifier = reachableMonsterRoom();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    const eventBus = gameContext.eventBus;
    const listener = new SendHeroToStartListener(gameContext);
    listener.listenForHeroDefeatEvents(eventBus, "hero");

    const killed = new HeroKilled("monster", roomIdentifier, 2, 2);
    eventBus.publish(killed);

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

import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { findSpace } from "../../src/board/find-space.ts";
import { SendHeroToStartListener } from "../../src/event-handlers/send-hero-to-start-listener.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import { FairDie } from "../../src/models/die.ts";
import { readBoardPositionsFromStore } from "../../src/repositories/board-position-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { reachableMonsterRoom } from "../support/reachable-monster-room.ts";

describe("a killed hero", () => {
  it("goes back to Start", () => {
    const roomIdentifier = reachableMonsterRoom();
    const events = new EventTarget();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    const eventBus = gameContext.eventBus;
    const listener = new SendHeroToStartListener(gameContext);
    listener.listenForHeroDefeatEvents(eventBus, events, "hero");

    const killed = new HeroKilled("monster", roomIdentifier, 2, 2);
    eventBus.publish(killed);

    const positions = readBoardPositionsFromStore(gameContext.boardPositionStore);
    const space = findSpace(dungeonBoard, positions.hero ?? "");
    expect(space?.isStart).toBe(true);
  });
});

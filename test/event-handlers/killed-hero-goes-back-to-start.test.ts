import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { findSpace } from "../../src/board/find-space.ts";
import { SendHeroToStartListener } from "../../src/event-handlers/send-hero-to-start-listener.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { reachableMonsterRoom } from "../../src/test-support/reachable-monster-room.ts";

describe("a killed hero", () => {
  it("goes back to Start", () => {
    const roomIdentifier = reachableMonsterRoom();
    let heroSpace = roomIdentifier;
    let destination = "";
    const events = new EventTarget();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    const listener = new SendHeroToStartListener(gameContext);
    listener.listenForHeroDefeatEvents(events, (spaceIdentifier) => {
      destination = spaceIdentifier;
      heroSpace = spaceIdentifier;
    });

    events.dispatchEvent(new HeroKilled("monster", roomIdentifier, 2, 2));

    const space = findSpace(dungeonBoard, destination);
    expect(space?.isStart).toBe(true);
    expect(heroSpace).toBe(destination);
  });
});

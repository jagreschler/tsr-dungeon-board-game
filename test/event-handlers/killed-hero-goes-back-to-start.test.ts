import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { findSpace } from "../../src/board/find-space.ts";
import { ClearedRooms } from "../../src/models/cleared-rooms.ts";
import { SafeSpaceFinder } from "../../src/combat/safe-space-finder.ts";
import { HeroRelocationListener } from "../../src/event-handlers/hero-relocation-listener.ts";
import { HeroKilled } from "../../src/events/hero-killed.ts";
import { SecretDoorDiscoveries } from "../../src/secret-doors/secret-door-discoveries.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { reachableMonsterRoom } from "../../src/test-support/reachable-monster-room.ts";

describe("a killed hero", () => {
  it("goes back to Start", () => {
    const roomIdentifier = reachableMonsterRoom();
    let heroSpace = roomIdentifier;
    let destination = "";
    const events = new EventTarget();
    const gameContext = buildGameContextForTest();
    const clearedRooms = new ClearedRooms(gameContext);
    const safeSpaceFinder = new SafeSpaceFinder(
      dungeonBoard,
      SecretDoorDiscoveries.open("hero", gameContext),
      clearedRooms,
      () => heroSpace,
    );
    const listener = new HeroRelocationListener(
      safeSpaceFinder,
      (spaceIdentifier) => {
        destination = spaceIdentifier;
        heroSpace = spaceIdentifier;
      },
      events,
    );
    listener.listenForHeroRelocationEvents();

    events.dispatchEvent(new HeroKilled("monster", roomIdentifier, 2, 2));

    const space = findSpace(dungeonBoard, destination);
    expect(space?.isStart).toBe(true);
  });
});

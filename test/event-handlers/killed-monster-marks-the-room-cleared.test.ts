import { describe, expect, it } from "vitest";
import { MarkRoomClearedListener } from "../../src/event-handlers/mark-room-cleared-listener.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";

describe("a killed monster", () => {
  it("clears that room", () => {
    const gameContext = buildGameContextForTest();
    const eventBus = gameContext.eventBus;
    const markRoomClearedListener = new MarkRoomClearedListener(gameContext);
    markRoomClearedListener.listenForMonsterKilled();
    const killed = new MonsterKilled("Goblins", roomIdentifier, 8, 4);
    eventBus.publish(killed);

    const clearedRooms = gameContext.clearedRooms;
    expect(clearedRooms.has(roomIdentifier)).toBe(true);
  });
});

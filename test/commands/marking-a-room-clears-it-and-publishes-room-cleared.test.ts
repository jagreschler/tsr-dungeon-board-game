import { describe, expect, it } from "vitest";
import { MarkRoomCleared } from "../../src/commands/mark-room-cleared.ts";
import { listen } from "../../src/events/listen.ts";
import { RoomCleared } from "../../src/events/room-cleared.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";

describe("marking a room", () => {
  it("records the room, publishes RoomCleared once, and keeps the room after a reload", () => {
    const gameContext = buildGameContextForTest();
    const eventBus = gameContext.eventBus;
    const published: string[] = [];
    listen(eventBus, RoomCleared, (event) => {
      published.push(event.spaceIdentifier);
    });
    const markRoomClearedCommand = new MarkRoomCleared(gameContext);
    markRoomClearedCommand.execute(roomIdentifier);

    const clearedRooms = gameContext.clearedRooms;
    expect(clearedRooms.has(roomIdentifier)).toBe(true);
    expect(published).toEqual([roomIdentifier]);

    const die = new FairDie();
    const reloaded = buildGameContextForTest(die, {
      clearedRoomStore: gameContext.clearedRoomStore,
    });
    const reloadedRooms = reloaded.clearedRooms;
    expect(reloadedRooms.has(roomIdentifier)).toBe(true);
  });
});

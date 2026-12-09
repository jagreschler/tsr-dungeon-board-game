import { describe, expect, it } from "vitest";
import { MarkRoomCleared } from "../../src/commands/mark-room-cleared.ts";
import { listen } from "../../src/events/listen.ts";
import { RoomCleared } from "../../src/events/room-cleared.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";

describe("clearing a room again", () => {
  it("publishes nothing more", () => {
    const gameContext = buildGameContextForTest();
    const eventBus = gameContext.eventBus;
    const published: string[] = [];
    listen(eventBus, RoomCleared, (event) => {
      published.push(event.spaceIdentifier);
    });
    const markRoomClearedCommand = new MarkRoomCleared(gameContext);
    markRoomClearedCommand.execute(roomIdentifier);
    markRoomClearedCommand.execute(roomIdentifier);

    expect(published).toEqual([roomIdentifier]);
  });
});

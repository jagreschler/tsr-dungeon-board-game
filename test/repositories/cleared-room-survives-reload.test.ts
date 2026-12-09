import { describe, expect, it } from "vitest";
import { ClearedRooms } from "../../src/models/cleared-rooms.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  canWalkThroughTheRoom,
  clearTheRoom,
  MemoryClearedRoomStore,
} from "../../src/test-support/cleared-room-reload-fixture.ts";

describe("a cleared room", () => {
  it("is still walked through after a reload", () => {
    const store = new MemoryClearedRoomStore();
    clearTheRoom(store);

    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, { clearedRoomStore: store });
    const reloaded = new ClearedRooms(gameContext);

    expect(canWalkThroughTheRoom(reloaded)).toBe(true);
  });
});

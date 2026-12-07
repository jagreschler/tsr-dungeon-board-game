import { describe, expect, it } from "vitest";
import { ClearedRooms } from "../../src/models/cleared-rooms.ts";
import {
  canWalkThroughTheRoom,
  clearTheRoom,
  MemoryClearedRoomStore,
} from "../../src/test-support/cleared-room-reload-fixture.ts";

describe("a cleared room", () => {
  it("is still walked through after a reload", () => {
    const store = new MemoryClearedRoomStore();
    clearTheRoom(store);

    const reloaded = new ClearedRooms(store);

    expect(canWalkThroughTheRoom(reloaded)).toBe(true);
  });
});

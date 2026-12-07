import { describe, expect, it } from "vitest";
import { ClearedRooms } from "../../src/combat/cleared-rooms.ts";
import { CLEARED_ROOMS_STORAGE_KEY } from "../../src/repositories/cleared-room-repository.ts";
import {
  canWalkThroughTheRoom,
  MemoryClearedRoomStore,
} from "../../src/test-support/cleared-room-reload-fixture.ts";

describe("a cleared-room repository", () => {
  it("starts with no cleared rooms when its stored data is missing or corrupt", () => {
    const missing = new ClearedRooms(new MemoryClearedRoomStore());
    expect(canWalkThroughTheRoom(missing)).toBe(false);

    const store = new MemoryClearedRoomStore();
    store.setItem(CLEARED_ROOMS_STORAGE_KEY, "{");
    const corrupt = new ClearedRooms(store);

    expect(canWalkThroughTheRoom(corrupt)).toBe(false);
  });
});

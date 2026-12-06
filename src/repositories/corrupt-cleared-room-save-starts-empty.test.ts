import { describe, expect, it } from "vitest";
import { ClearedRooms } from "../combat/cleared-rooms.ts";
import { CLEARED_ROOMS_STORAGE_KEY } from "./cleared-room-repository.ts";
import {
  canWalkThroughTheRoom,
  MemoryClearedRoomStore,
} from "../test-support/cleared-room-reload-fixture.ts";

describe("a cleared-room save", () => {
  it("starts with no cleared rooms when the save is missing or corrupt", () => {
    const missing = new ClearedRooms(new MemoryClearedRoomStore());
    expect(canWalkThroughTheRoom(missing)).toBe(false);

    const store = new MemoryClearedRoomStore();
    store.setItem(CLEARED_ROOMS_STORAGE_KEY, "{");
    const corrupt = new ClearedRooms(store);

    expect(canWalkThroughTheRoom(corrupt)).toBe(false);
  });
});

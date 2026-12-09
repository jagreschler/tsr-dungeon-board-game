import { describe, expect, it } from "vitest";
import { ClearedRooms } from "../../src/models/cleared-rooms.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { CLEARED_ROOMS_STORAGE_KEY } from "../../src/repositories/cleared-room-repository.ts";
import {
  canWalkThroughTheRoom,
  MemoryClearedRoomStore,
} from "../../src/test-support/cleared-room-reload-fixture.ts";

describe("a cleared-room repository", () => {
  it("starts with no cleared rooms when its stored data is missing or corrupt", () => {
    const missingStore = new MemoryClearedRoomStore();
    const missingContext = buildGameContextForTest();
    const missing = new ClearedRooms(missingContext, missingStore);
    expect(canWalkThroughTheRoom(missing)).toBe(false);

    const store = new MemoryClearedRoomStore();
    store.setItem(CLEARED_ROOMS_STORAGE_KEY, "{");
    const corruptContext = buildGameContextForTest();
    const corrupt = new ClearedRooms(corruptContext, store);

    expect(canWalkThroughTheRoom(corrupt)).toBe(false);
  });
});

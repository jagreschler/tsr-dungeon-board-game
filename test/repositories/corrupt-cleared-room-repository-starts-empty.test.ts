import { describe, expect, it } from "vitest";
import { ClearedRooms } from "../../src/models/cleared-rooms.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { CLEARED_ROOMS_STORAGE_KEY } from "../../src/repositories/cleared-room-repository.ts";
import {
  canWalkThroughTheRoom,
  MemoryClearedRoomStore,
} from "../../src/test-support/cleared-room-reload-fixture.ts";

describe("a cleared-room repository", () => {
  it("starts with no cleared rooms when its stored data is missing or corrupt", () => {
    const missingStore = new MemoryClearedRoomStore();
    const missingDie = new FairDie();
    const missingContext = buildGameContextForTest(missingDie, {
      clearedRoomStore: missingStore,
    });
    const missing = new ClearedRooms(missingContext);
    expect(canWalkThroughTheRoom(missing)).toBe(false);

    const store = new MemoryClearedRoomStore();
    store.setItem(CLEARED_ROOMS_STORAGE_KEY, "{");
    const corruptDie = new FairDie();
    const corruptContext = buildGameContextForTest(corruptDie, {
      clearedRoomStore: store,
    });
    const corrupt = new ClearedRooms(corruptContext);

    expect(canWalkThroughTheRoom(corrupt)).toBe(false);
  });
});

import { describe, expect, it } from "vitest";
import { DroppedTreasure } from "../../src/models/dropped-treasure.ts";
import { DROPPED_TREASURE_STORAGE_KEY } from "../../src/repositories/dropped-treasure-repository.ts";
import { MemoryClearedRoomStore } from "../../src/test-support/cleared-room-reload-fixture.ts";
import { cardsFromTheNextKill } from "../../src/test-support/dropped-treasure-fixture.ts";

describe("a dropped-treasure repository", () => {
  it("starts with no dropped treasure when its stored data is missing or corrupt", () => {
    const missingStore = new MemoryClearedRoomStore();
    const missing = new DroppedTreasure(missingStore);
    expect(cardsFromTheNextKill(missing)).toBe(0);

    const store = new MemoryClearedRoomStore();
    store.setItem(DROPPED_TREASURE_STORAGE_KEY, "{");
    const corrupt = new DroppedTreasure(store);

    expect(cardsFromTheNextKill(corrupt)).toBe(0);
  });
});

import { describe, expect, it } from "vitest";
import { DroppedTreasure } from "../cards/dropped-treasure.ts";
import { MemoryClearedRoomStore } from "../test-support/cleared-room-reload-fixture.ts";
import { cardsFromTheNextKill } from "../test-support/dropped-treasure-fixture.ts";
import { DROPPED_TREASURE_STORAGE_KEY } from "./dropped-treasure-repository.ts";

describe("a dropped-treasure save", () => {
  it("starts with no dropped treasure when the save is missing or corrupt", () => {
    const missing = new DroppedTreasure(new MemoryClearedRoomStore());
    expect(cardsFromTheNextKill(missing)).toBe(0);

    const store = new MemoryClearedRoomStore();
    store.setItem(DROPPED_TREASURE_STORAGE_KEY, "{");
    const corrupt = new DroppedTreasure(store);

    expect(cardsFromTheNextKill(corrupt)).toBe(0);
  });
});

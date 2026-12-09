import { describe, expect, it } from "vitest";
import { DroppedTreasure } from "../../src/models/dropped-treasure.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { MemoryClearedRoomStore } from "../../src/test-support/cleared-room-reload-fixture.ts";
import { cardsFromTheNextKill } from "../../src/test-support/dropped-treasure-fixture.ts";
import { DROPPED_TREASURE_STORAGE_KEY } from "../../src/repositories/dropped-treasure-repository.ts";

describe("a dropped-treasure repository", () => {
  it("starts with no dropped treasure when its stored data is missing or corrupt", () => {
    const missingStore = new MemoryClearedRoomStore();
    const missingDie = new FairDie();
    const missingContext = buildGameContextForTest(missingDie, {
      droppedTreasureStore: missingStore,
    });
    const missing = new DroppedTreasure(missingContext);
    expect(cardsFromTheNextKill(missing)).toBe(0);

    const store = new MemoryClearedRoomStore();
    store.setItem(DROPPED_TREASURE_STORAGE_KEY, "{");
    const corruptDie = new FairDie();
    const corruptContext = buildGameContextForTest(corruptDie, {
      droppedTreasureStore: store,
    });
    const corrupt = new DroppedTreasure(corruptContext);

    expect(cardsFromTheNextKill(corrupt)).toBe(0);
  });
});

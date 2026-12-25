import { describe, expect, it } from "vitest";
import { ResetDataStores } from "../../src/commands/reset-data-stores.ts";
import { listen } from "../../src/events/listen.ts";
import { DataStoresReset } from "../../src/events/data-stores-reset.ts";
import { FairDie } from "../../src/models/die.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { SAVED_GAME_STORAGE_KEYS } from "../../src/repositories/saved-game-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

describe("ResetDataStores", () => {
  it("publishes DataStoresReset only after the save is already gone", () => {
    const store = new MemoryStore();
    for (const key of SAVED_GAME_STORAGE_KEYS) {
      store.setItem(key, "saved");
    }
    const gameContext = buildGameContextForTest(new FairDie(), {
      savedGameStore: store,
    });
    const eventBus = gameContext.eventBus;
    let keysLeftWhenPublished = -1;
    listen(eventBus, DataStoresReset, () => {
      let remaining = 0;
      for (const key of SAVED_GAME_STORAGE_KEYS) {
        if (store.getItem(key) === null) {
          continue;
        }
        remaining += 1;
      }
      keysLeftWhenPublished = remaining;
    });
    const resetDataStoresCommand = new ResetDataStores(gameContext);
    resetDataStoresCommand.call();

    expect(keysLeftWhenPublished).toBe(0);
  });
});

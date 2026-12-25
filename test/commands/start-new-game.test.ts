import { describe, expect, it } from "vitest";
import { StartNewGame } from "../../src/commands/start-new-game.ts";
import { listen } from "../../src/events/listen.ts";
import { NewGameStarted } from "../../src/events/new-game-started.ts";
import { FairDie } from "../../src/models/die.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { SAVED_GAME_STORAGE_KEYS } from "../../src/repositories/saved-game-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

describe("StartNewGame", () => {
  it("publishes NewGameStarted once", () => {
    const store = new MemoryStore();
    for (const key of SAVED_GAME_STORAGE_KEYS) {
      store.setItem(key, "saved");
    }
    const gameContext = buildGameContextForTest(new FairDie(), {
      savedGameStore: store,
    });
    const eventBus = gameContext.eventBus;
    let started = 0;
    listen(eventBus, NewGameStarted, () => {
      started += 1;
    });
    const startNewGameCommand = new StartNewGame(gameContext);
    startNewGameCommand.call();

    expect(started).toBe(1);
    for (const key of SAVED_GAME_STORAGE_KEYS) {
      expect(store.getItem(key)).toBe("saved");
    }
  });
});

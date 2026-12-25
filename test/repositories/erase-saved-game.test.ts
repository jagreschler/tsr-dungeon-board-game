import { describe, expect, it } from "vitest";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import {
  eraseSavedGame,
  SAVED_GAME_STORAGE_KEYS,
} from "../../src/repositories/saved-game-repository.ts";

describe("eraseSavedGame", () => {
  it("removes every saved game key and leaves an unrelated key alone", () => {
    const store = new MemoryStore();
    for (const key of SAVED_GAME_STORAGE_KEYS) {
      store.setItem(key, "saved");
    }
    store.setItem("afterlight.project", "keep");

    eraseSavedGame(store);

    for (const key of SAVED_GAME_STORAGE_KEYS) {
      expect(store.getItem(key)).toBe(null);
    }
    expect(store.getItem("afterlight.project")).toBe("keep");
    expect(SAVED_GAME_STORAGE_KEYS.length).toBe(8);
  });
});

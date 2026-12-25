import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../src/catalogs/dungeon-layout.ts";
import { StartNewGame } from "../src/commands/start-new-game.ts";
import { DungeonSession } from "../src/dungeon-session.ts";
import { heroPiece } from "../src/models/hero-piece.ts";
import { MemoryStore } from "../src/repositories/memory-store.ts";
import { SAVED_GAME_STORAGE_KEYS } from "../src/repositories/saved-game-repository.ts";

describe("a real session", () => {
  it("erases the save through the listener when StartNewGame runs", () => {
    const store = new MemoryStore();
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      doorStore: store,
      boardPositionStore: store,
      clearedRoomStore: store,
      droppedTreasureStore: store,
      heroTreasureStore: store,
      treasureDecksStore: store,
      monsterInPlayStore: store,
      savedGameStore: store,
    });
    for (const key of SAVED_GAME_STORAGE_KEYS) {
      store.setItem(key, "saved");
    }
    store.setItem("afterlight.project", "keep");

    const startNewGameCommand = new StartNewGame(session.gameContext);
    startNewGameCommand.call();

    for (const key of SAVED_GAME_STORAGE_KEYS) {
      expect(store.getItem(key)).toBe(null);
    }
    expect(store.getItem("afterlight.project")).toBe("keep");
  });
});

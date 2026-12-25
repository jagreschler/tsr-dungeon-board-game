import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../src/catalogs/dungeon-layout.ts";
import { StartNewGame } from "../src/commands/start-new-game.ts";
import { DungeonSession } from "../src/dungeon-session.ts";
import { ReloadPageListener } from "../src/event-handlers/reload-page-listener.ts";
import { EventBus } from "../src/events/event-bus.ts";
import { heroPiece } from "../src/models/hero-piece.ts";
import { MemoryStore } from "../src/repositories/memory-store.ts";
import { SAVED_GAME_STORAGE_KEYS } from "../src/repositories/saved-game-repository.ts";

describe("reload after a new game", () => {
  it("runs only after the save is already gone", () => {
    const store = new MemoryStore();
    const eventBus = new EventBus();
    let keysLeftWhenReloadRan = -1;
    const reloadPageListener = new ReloadPageListener(eventBus, () => {
      let remaining = 0;
      for (const key of SAVED_GAME_STORAGE_KEYS) {
        if (store.getItem(key) === null) {
          continue;
        }
        remaining += 1;
      }
      keysLeftWhenReloadRan = remaining;
    });
    reloadPageListener.listenForDataStoresReset();

    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      eventBus,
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

    const startNewGameCommand = new StartNewGame(session.gameContext);
    startNewGameCommand.call();

    expect(keysLeftWhenReloadRan).toBe(0);
  });
});

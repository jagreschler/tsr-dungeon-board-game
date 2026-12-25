import { dungeonBoard } from "./catalogs/dungeon-board.ts";
import { dungeonLayout } from "./catalogs/dungeon-layout.ts";
import type { DebugMode } from "./debug-tools/debug-mode.ts";
import { everySecretDoor } from "./debug-tools/every-secret-door.ts";
import { DungeonSession } from "./dungeon-session.ts";
import { heroPiece } from "./models/hero-piece.ts";

export function openDungeon(debugMode: DebugMode): DungeonSession {
  const foundSecretDoors = debugMode.isOn()
    ? everySecretDoor(dungeonBoard)
    : undefined;

  return new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
    doorStore: window.localStorage,
    boardPositionStore: window.localStorage,
    clearedRoomStore: window.localStorage,
    droppedTreasureStore: window.localStorage,
    heroTreasureStore: window.localStorage,
    treasureDecksStore: window.localStorage,
    monsterInPlayStore: window.localStorage,
    savedGameStore: window.localStorage,
    characterClass: "hero",
    foundSecretDoors,
  });
}

import { dungeonBoard } from "../board/dungeon-board.ts";
import { everySecretDoor } from "../debug-tools/every-secret-door.ts";
import { heroPiece } from "../pieces/hero-piece.ts";
import type { DoorStore } from "../secret-doors/found-secret-door-save.ts";
import { writePlayerSecretDoors } from "../secret-doors/found-secret-door-save.ts";
import { MemoryDoorStore } from "../secret-doors/secret-door-search-fixture.ts";

export function seededDoorStore(): DoorStore {
  const store = new MemoryDoorStore();
  const doors = everySecretDoor(dungeonBoard);
  writePlayerSecretDoors(store, heroPiece.identifier, {
    usable: doors,
    foundThisTurn: [],
    searchedThisTurn: false,
  });
  return store;
}

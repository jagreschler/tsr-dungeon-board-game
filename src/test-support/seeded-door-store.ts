import { dungeonBoard } from "../board/dungeon-board.ts";
import { everySecretDoor } from "../debug-tools/every-secret-door.ts";
import { heroPiece } from "../pieces/hero-piece.ts";
import {
  writeSecretDoorDiscoverersToStore,
  type DoorStore,
  type StoredSecretDoorDiscoverers,
} from "../repositories/secret-door-discoverers-repository.ts";
import { secretDoorIdentifier } from "../secret-doors/secret-door-list.ts";
import { MemoryDoorStore } from "./secret-door-search-fixture.ts";

export function seededDoorStore(): DoorStore {
  const store = new MemoryDoorStore();
  const doors = everySecretDoor(dungeonBoard);
  const discoverers: StoredSecretDoorDiscoverers = {};
  for (const door of doors) {
    discoverers[secretDoorIdentifier(door)] = [heroPiece.identifier];
  }
  writeSecretDoorDiscoverersToStore(store, discoverers);
  return store;
}

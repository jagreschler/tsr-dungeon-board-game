import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { everySecretDoor } from "../../src/debug-tools/every-secret-door.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { SecretDoorSerializer } from "../../src/serializers/secret-door-serializer.ts";
import {
  writeSecretDoorDiscoverersToStore,
  type DoorStore,
  type StoredSecretDoorDiscoverers,
} from "../../src/repositories/secret-door-discoverers-repository.ts";
import { MemoryDoorStore } from "./secret-door-search-fixture.ts";

export function seededDoorStore(): DoorStore {
  const store = new MemoryDoorStore();
  const doors = everySecretDoor(dungeonBoard);
  const secretDoorSerializer = new SecretDoorSerializer();
  const discoverers: StoredSecretDoorDiscoverers = {};
  for (const door of doors) {
    const identifier = secretDoorSerializer.serialize(door);
    discoverers[identifier] = [heroPiece.identifier];
  }
  writeSecretDoorDiscoverersToStore(store, discoverers);
  return store;
}

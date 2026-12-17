import { listDoorsFoundByPlayer } from "../queries/secret-door-discoverers.ts";
import {
  readSecretDoorDiscoverersFromStore,
  writeSecretDoorDiscoverersToStore,
  type DoorStore,
  type StoredSecretDoorDiscoverers,
} from "../repositories/secret-door-discoverers-repository.ts";
import { secretDoorIdentifier } from "./secret-door-list.ts";
import type { SecretDoor } from "./secret-door.ts";

export class SecretDoorsFound {
  readonly discoverers: StoredSecretDoorDiscoverers;

  constructor(private readonly doorStore: DoorStore) {
    this.discoverers = readSecretDoorDiscoverersFromStore(doorStore);
  }

  hasFound(playerIdentifier: string, door: SecretDoor): boolean {
    const finders = this.discoverers[secretDoorIdentifier(door)];
    if (finders === undefined) {
      return false;
    }
    return finders.includes(playerIdentifier);
  }

  recordFound(playerIdentifier: string, door: SecretDoor): void {
    if (this.hasFound(playerIdentifier, door) === true) {
      return;
    }
    const identifier = secretDoorIdentifier(door);
    const current = this.discoverers[identifier];
    if (current === undefined) {
      const finders = [playerIdentifier];
      this.discoverers[identifier] = finders;
    } else {
      current.push(playerIdentifier);
    }
    this.write();
  }

  forget(playerIdentifier: string): void {
    const remaining: StoredSecretDoorDiscoverers = {};
    for (const [identifier, finders] of Object.entries(this.discoverers)) {
      const stillFinding: string[] = [];
      for (const finder of finders) {
        if (finder === playerIdentifier) {
          continue;
        }
        stillFinding.push(finder);
      }
      if (stillFinding.length === 0) {
        continue;
      }
      remaining[identifier] = stillFinding;
    }
    const discoverers = this.discoverers;
    for (const identifier of Object.keys(discoverers)) {
      delete discoverers[identifier];
    }
    for (const [identifier, finders] of Object.entries(remaining)) {
      discoverers[identifier] = finders;
    }
    this.write();
  }

  doorsFoundBy(playerIdentifier: string): readonly SecretDoor[] {
    const doors = listDoorsFoundByPlayer(this.discoverers, playerIdentifier);
    return doors;
  }

  private write(): void {
    writeSecretDoorDiscoverersToStore(this.doorStore, this.discoverers);
  }
}

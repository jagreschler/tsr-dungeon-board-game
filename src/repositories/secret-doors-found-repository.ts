import type { SecretDoor } from "../models/secret-door.ts";
import { SecretDoorSerializer } from "../serializers/secret-door-serializer.ts";
import type { StoredSecretDoorDiscoverers } from "./secret-door-discoverers-repository.ts";

export class SecretDoorsFoundRepository {
  readonly discoverers: StoredSecretDoorDiscoverers;

  constructor(discoverers: StoredSecretDoorDiscoverers = {}) {
    this.discoverers = discoverers;
  }

  hasFound(playerIdentifier: string, door: SecretDoor): boolean {
    const secretDoorSerializer = new SecretDoorSerializer();
    const identifier = secretDoorSerializer.serialize(door);
    const finders = this.discoverers[identifier];
    if (finders === undefined) {
      return false;
    }
    return finders.includes(playerIdentifier);
  }

  recordFound(playerIdentifier: string, door: SecretDoor): void {
    if (this.hasFound(playerIdentifier, door) === true) {
      return;
    }
    const secretDoorSerializer = new SecretDoorSerializer();
    const identifier = secretDoorSerializer.serialize(door);
    const current = this.discoverers[identifier];
    if (current === undefined) {
      const finders = [playerIdentifier];
      this.discoverers[identifier] = finders;
    } else {
      current.push(playerIdentifier);
    }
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
  }

  doorsFoundBy(playerIdentifier: string): readonly SecretDoor[] {
    const secretDoorSerializer = new SecretDoorSerializer();
    const doors: SecretDoor[] = [];
    for (const [identifier, finders] of Object.entries(this.discoverers)) {
      if (finders.includes(playerIdentifier) === false) {
        continue;
      }
      const door = secretDoorSerializer.deserialize(identifier);
      if (door === undefined) {
        continue;
      }
      doors.push(door);
    }
    return doors;
  }
}

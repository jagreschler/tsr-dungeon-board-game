import { secretDoorFromIdentifier } from "../models/secret-door-list.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import type { StoredSecretDoorDiscoverers } from "../repositories/secret-door-discoverers-repository.ts";

export function listDoorsFoundByPlayer(
  discoverers: StoredSecretDoorDiscoverers,
  playerIdentifier: string,
): SecretDoor[] {
  const doors: SecretDoor[] = [];
  for (const [identifier, finders] of Object.entries(discoverers)) {
    if (finders.includes(playerIdentifier) === false) {
      continue;
    }
    const door = secretDoorFromIdentifier(identifier);
    if (door === undefined) {
      continue;
    }
    doors.push(door);
  }
  return doors;
}

import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import type { StoredSecretDoorDiscoverers } from "../repositories/secret-door-discoverers-repository.ts";
import { secretDoorFromIdentifier } from "./secret-door-list.ts";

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

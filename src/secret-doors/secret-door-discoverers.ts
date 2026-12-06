import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import {
  readSecretDoorDiscoverersFromStore,
  writeSecretDoorDiscoverersToStore,
  type DoorStore,
  type StoredSecretDoorDiscoverers,
} from "../repositories/secret-door-discoverers-repository.ts";
import {
  readSecretDoorTurnRecordFromStore,
  writeSecretDoorTurnRecordToStore,
  type StoredSecretDoorTurnRecord,
} from "../repositories/secret-door-turn-record-repository.ts";
import {
  secretDoorFromIdentifier,
  secretDoorIdentifier,
} from "./secret-door-list.ts";

export type DiscoveredDoors = {
  usable: SecretDoor[];
  unopened: SecretDoor[];
  alreadySearched: boolean;
};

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

export function replacePlayerInDiscoverers(
  discoverers: StoredSecretDoorDiscoverers,
  playerIdentifier: string,
  doors: readonly SecretDoor[],
): StoredSecretDoorDiscoverers {
  const replaced: StoredSecretDoorDiscoverers = {};
  for (const [identifier, finders] of Object.entries(discoverers)) {
    const remaining = removeNameFromNames(finders, playerIdentifier);
    if (remaining.length === 0) {
      continue;
    }
    replaced[identifier] = remaining;
  }
  for (const door of doors) {
    const identifier = secretDoorIdentifier(door);
    const current = replaced[identifier];
    const finders = current === undefined ? [] : Array.from(current);
    if (finders.includes(playerIdentifier) === false) {
      finders.push(playerIdentifier);
    }
    replaced[identifier] = finders;
  }
  return replaced;
}

export function readDiscoveredDoorsFromStore(
  store: DoorStore,
  playerIdentifier: string,
): DiscoveredDoors {
  const discoverers = readSecretDoorDiscoverersFromStore(store);
  const turnRecord = readSecretDoorTurnRecordFromStore(
    store,
    playerIdentifier,
  );
  const usable: SecretDoor[] = [];
  const unopened: SecretDoor[] = [];
  const found = listDoorsFoundByPlayer(discoverers, playerIdentifier);
  for (const door of found) {
    const identifier = secretDoorIdentifier(door);
    if (turnRecord.unopenedDoorIdentifiers.includes(identifier) === true) {
      unopened.push(door);
    } else {
      usable.push(door);
    }
  }
  const discovered: DiscoveredDoors = {
    usable,
    unopened,
    alreadySearched: turnRecord.alreadySearched,
  };
  return discovered;
}

export function writeDiscoveredDoorsToStore(
  store: DoorStore,
  playerIdentifier: string,
  known: readonly SecretDoor[],
  unopened: readonly SecretDoor[],
  alreadySearched: boolean,
): void {
  const discoverers = readSecretDoorDiscoverersFromStore(store);
  const replaced = replacePlayerInDiscoverers(
    discoverers,
    playerIdentifier,
    known,
  );
  writeSecretDoorDiscoverersToStore(store, replaced);
  const unopenedDoorIdentifiers: string[] = [];
  for (const door of unopened) {
    unopenedDoorIdentifiers.push(secretDoorIdentifier(door));
  }
  const turnRecord: StoredSecretDoorTurnRecord = {
    alreadySearched,
    unopenedDoorIdentifiers,
  };
  writeSecretDoorTurnRecordToStore(store, playerIdentifier, turnRecord);
}

function removeNameFromNames(
  names: readonly string[],
  playerIdentifier: string,
): string[] {
  const remaining: string[] = [];
  for (const name of names) {
    if (name === playerIdentifier) {
      continue;
    }
    remaining.push(name);
  }
  return remaining;
}

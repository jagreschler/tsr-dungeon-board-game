import {
  saveFileFrom,
  type PlayerSecretDoorSave,
  type SecretDoorSaveFile,
} from "./parse-found-secret-door-save.ts";

export type { PlayerSecretDoorSave };

const STORAGE_KEY = "dungeon.found-secret-doors";

export type DoorStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export function readPlayerSecretDoors(
  store: DoorStore,
  playerIdentifier: string,
): PlayerSecretDoorSave {
  const file = readFile(store);
  const saved = file.players[playerIdentifier];
  if (saved === undefined) {
    return { usable: [], foundThisTurn: [], searchedThisTurn: false };
  }
  return {
    usable: saved.usable,
    foundThisTurn: saved.foundThisTurn,
    searchedThisTurn: saved.searchedThisTurn,
  };
}

export function writePlayerSecretDoors(
  store: DoorStore,
  playerIdentifier: string,
  save: PlayerSecretDoorSave,
): void {
  const file = readFile(store);
  file.players[playerIdentifier] = {
    usable: save.usable,
    foundThisTurn: save.foundThisTurn,
    searchedThisTurn: save.searchedThisTurn,
  };
  store.setItem(STORAGE_KEY, JSON.stringify(file));
}

function readFile(store: DoorStore): SecretDoorSaveFile {
  const raw = store.getItem(STORAGE_KEY);
  if (raw === null || raw === "") {
    return { players: {} };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { players: {} };
  }

  return saveFileFrom(parsed);
}

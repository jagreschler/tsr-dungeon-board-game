import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

export type PlayerSecretDoorSave = {
  usable: SecretDoor[];
  foundThisTurn: SecretDoor[];
  searchedThisTurn: boolean;
};

export type SecretDoorSaveFile = {
  players: Record<string, PlayerSecretDoorSave>;
};

export function saveFileFrom(parsed: unknown): SecretDoorSaveFile {
  if (typeof parsed !== "object" || parsed === null) {
    return { players: {} };
  }

  const players = (parsed as { players?: unknown }).players;
  if (typeof players !== "object" || players === null) {
    return { players: {} };
  }

  const file: SecretDoorSaveFile = { players: {} };
  for (const [playerIdentifier, value] of Object.entries(players)) {
    file.players[playerIdentifier] = playerSaveFrom(value);
  }
  return file;
}

function playerSaveFrom(value: unknown): PlayerSecretDoorSave {
  if (typeof value !== "object" || value === null) {
    return { usable: [], foundThisTurn: [], searchedThisTurn: false };
  }

  const record = value as {
    usable?: unknown;
    foundThisTurn?: unknown;
    searchedThisTurn?: unknown;
  };
  return {
    usable: doorsFrom(record.usable),
    foundThisTurn: doorsFrom(record.foundThisTurn),
    searchedThisTurn: record.searchedThisTurn === true,
  };
}

function doorsFrom(value: unknown): SecretDoor[] {
  if (Array.isArray(value) === false) {
    return [];
  }

  const doors: SecretDoor[] = [];
  for (const entry of value) {
    const door = doorFrom(entry);
    if (door !== undefined) {
      doors.push(door);
    }
  }
  return doors;
}

function doorFrom(value: unknown): SecretDoor | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const door = value as {
    fromSpaceIdentifier?: unknown;
    toSpaceIdentifier?: unknown;
  };
  if (typeof door.fromSpaceIdentifier !== "string") {
    return undefined;
  }
  if (typeof door.toSpaceIdentifier !== "string") {
    return undefined;
  }

  return {
    fromSpaceIdentifier: door.fromSpaceIdentifier,
    toSpaceIdentifier: door.toSpaceIdentifier,
  };
}

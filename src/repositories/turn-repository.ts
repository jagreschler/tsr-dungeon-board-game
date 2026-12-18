import { Turn } from "../models/turn.ts";
import { SecretDoorSerializer } from "../serializers/secret-door-serializer.ts";
import type { DoorStore } from "./secret-door-discoverers-repository.ts";

export const TURN_STORAGE_KEY = "dungeon.turn";

type StoredTurn = {
  ended: boolean;
  searchedForSecretDoors: boolean;
  secretDoorsFoundThisTurn: string[];
};

export function readTurnFromStore(store: DoorStore): Turn {
  const raw = store.getItem(TURN_STORAGE_KEY);
  if (raw === null || raw === "") {
    return new Turn();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return new Turn();
  }

  const stored = validateStoredTurn(parsed);
  return turnFromStored(stored);
}

export function writeTurnToStore(store: DoorStore, turn: Turn): void {
  const secretDoorSerializer = new SecretDoorSerializer();
  const secretDoorsFoundThisTurn: string[] = [];
  for (const door of turn.secretDoorsFoundThisTurn) {
    secretDoorsFoundThisTurn.push(secretDoorSerializer.serialize(door));
  }
  const stored: StoredTurn = {
    ended: turn.ended,
    searchedForSecretDoors: turn.searchedForSecretDoors,
    secretDoorsFoundThisTurn,
  };
  store.setItem(TURN_STORAGE_KEY, JSON.stringify(stored));
}

function validateStoredTurn(parsed: unknown): StoredTurn | undefined {
  if (typeof parsed !== "object" || parsed === null) {
    return undefined;
  }

  const record = parsed as {
    ended?: unknown;
    searchedForSecretDoors?: unknown;
    secretDoorsFoundThisTurn?: unknown;
  };
  if (typeof record.ended !== "boolean") {
    return undefined;
  }
  if (typeof record.searchedForSecretDoors !== "boolean") {
    return undefined;
  }
  if (Array.isArray(record.secretDoorsFoundThisTurn) === false) {
    return undefined;
  }

  const secretDoorsFoundThisTurn: string[] = [];
  for (const entry of record.secretDoorsFoundThisTurn) {
    if (typeof entry !== "string" || entry === "") {
      continue;
    }
    secretDoorsFoundThisTurn.push(entry);
  }
  const stored: StoredTurn = {
    ended: record.ended,
    searchedForSecretDoors: record.searchedForSecretDoors,
    secretDoorsFoundThisTurn,
  };
  return stored;
}

function turnFromStored(stored: StoredTurn | undefined): Turn {
  const turn = new Turn();
  if (stored === undefined) {
    return turn;
  }

  turn.ended = stored.ended;
  turn.searchedForSecretDoors = stored.searchedForSecretDoors;
  const secretDoorSerializer = new SecretDoorSerializer();
  for (const identifier of stored.secretDoorsFoundThisTurn) {
    const door = secretDoorSerializer.deserialize(identifier);
    if (door === undefined) {
      continue;
    }
    turn.secretDoorsFoundThisTurn.push(door);
  }
  return turn;
}

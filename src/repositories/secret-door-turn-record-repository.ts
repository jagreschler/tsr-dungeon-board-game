import type { DoorStore } from "./secret-door-discoverers-repository.ts";

export const SECRET_DOOR_TURN_RECORDS_STORAGE_KEY =
  "dungeon.secret-door-turn-records";

export type StoredSecretDoorTurnRecord = {
  alreadySearched: boolean;
  unopenedDoorIdentifiers: string[];
};

type StoredSecretDoorTurnRecords = Record<string, StoredSecretDoorTurnRecord>;

export function readSecretDoorTurnRecordFromStore(
  store: DoorStore,
  playerIdentifier: string,
): StoredSecretDoorTurnRecord {
  const records = readSecretDoorTurnRecordsFromStore(store);
  const record = records[playerIdentifier];
  if (record === undefined) {
    const empty: StoredSecretDoorTurnRecord = {
      alreadySearched: false,
      unopenedDoorIdentifiers: [],
    };
    return empty;
  }
  return record;
}

export function writeSecretDoorTurnRecordToStore(
  store: DoorStore,
  playerIdentifier: string,
  record: StoredSecretDoorTurnRecord,
): void {
  const records = readSecretDoorTurnRecordsFromStore(store);
  records[playerIdentifier] = record;
  store.setItem(SECRET_DOOR_TURN_RECORDS_STORAGE_KEY, JSON.stringify(records));
}

function readSecretDoorTurnRecordsFromStore(
  store: DoorStore,
): StoredSecretDoorTurnRecords {
  const raw = store.getItem(SECRET_DOOR_TURN_RECORDS_STORAGE_KEY);
  if (raw === null || raw === "") {
    const empty: StoredSecretDoorTurnRecords = {};
    return empty;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const empty: StoredSecretDoorTurnRecords = {};
    return empty;
  }

  return validateStoredSecretDoorTurnRecords(parsed);
}

function validateStoredSecretDoorTurnRecords(
  parsed: unknown,
): StoredSecretDoorTurnRecords {
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed) === true
  ) {
    const empty: StoredSecretDoorTurnRecords = {};
    return empty;
  }

  const records: StoredSecretDoorTurnRecords = {};
  for (const [playerIdentifier, value] of Object.entries(parsed)) {
    if (playerIdentifier === "") {
      continue;
    }
    const record = validateStoredSecretDoorTurnRecord(value);
    if (record === undefined) {
      continue;
    }
    records[playerIdentifier] = record;
  }
  return records;
}

function validateStoredSecretDoorTurnRecord(
  value: unknown,
): StoredSecretDoorTurnRecord | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const record = value as {
    alreadySearched?: unknown;
    unopenedDoorIdentifiers?: unknown;
  };
  if (typeof record.alreadySearched !== "boolean") {
    return undefined;
  }
  if (Array.isArray(record.unopenedDoorIdentifiers) === false) {
    return undefined;
  }

  const unopenedDoorIdentifiers: string[] = [];
  for (const entry of record.unopenedDoorIdentifiers) {
    if (typeof entry !== "string" || entry === "") {
      continue;
    }
    unopenedDoorIdentifiers.push(entry);
  }
  const stored: StoredSecretDoorTurnRecord = {
    alreadySearched: record.alreadySearched,
    unopenedDoorIdentifiers,
  };
  return stored;
}

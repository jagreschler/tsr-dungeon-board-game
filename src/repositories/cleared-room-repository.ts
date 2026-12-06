export const CLEARED_ROOMS_STORAGE_KEY = "dungeon.cleared-rooms";

export type ClearedRoomStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type StoredClearedRooms = {
  spaceIdentifiers: string[];
};

export function readClearedRoomsFromStore(
  store: ClearedRoomStore,
): readonly string[] {
  const raw = store.getItem(CLEARED_ROOMS_STORAGE_KEY);
  if (raw === null || raw === "") {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  const storedClearedRooms = validateStoredClearedRooms(parsed);
  return storedClearedRooms.spaceIdentifiers;
}

export function writeClearedRoomsToStore(
  store: ClearedRoomStore,
  spaceIdentifiers: readonly string[],
): void {
  const identifiers = Array.from(spaceIdentifiers);
  const storedClearedRooms: StoredClearedRooms = {
    spaceIdentifiers: identifiers,
  };
  store.setItem(CLEARED_ROOMS_STORAGE_KEY, JSON.stringify(storedClearedRooms));
}

export function validateStoredClearedRooms(
  parsed: unknown,
): StoredClearedRooms {
  if (typeof parsed !== "object" || parsed === null) {
    const empty: StoredClearedRooms = { spaceIdentifiers: [] };
    return empty;
  }

  const record = parsed as { spaceIdentifiers?: unknown };
  const storedClearedRooms: StoredClearedRooms = {
    spaceIdentifiers: validateSpaceIdentifiers(record.spaceIdentifiers),
  };
  return storedClearedRooms;
}

function validateSpaceIdentifiers(value: unknown): string[] {
  if (Array.isArray(value) === false) {
    return [];
  }

  const identifiers: string[] = [];
  for (const entry of value) {
    if (typeof entry !== "string" || entry === "") {
      continue;
    }
    identifiers.push(entry);
  }
  return identifiers;
}

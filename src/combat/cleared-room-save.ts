export const CLEARED_ROOMS_STORAGE_KEY = "dungeon.cleared-rooms";

export type ClearedRoomStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type ClearedRoomSave = {
  spaceIdentifiers: string[];
};

export function readClearedRooms(store: ClearedRoomStore): readonly string[] {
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

  const save = validateClearedRoomSave(parsed);
  return save.spaceIdentifiers;
}

export function writeClearedRooms(
  store: ClearedRoomStore,
  spaceIdentifiers: readonly string[],
): void {
  const identifiers = Array.from(spaceIdentifiers);
  const save: ClearedRoomSave = {
    spaceIdentifiers: identifiers,
  };
  store.setItem(CLEARED_ROOMS_STORAGE_KEY, JSON.stringify(save));
}

export function validateClearedRoomSave(parsed: unknown): ClearedRoomSave {
  if (typeof parsed !== "object" || parsed === null) {
    const empty: ClearedRoomSave = { spaceIdentifiers: [] };
    return empty;
  }

  const record = parsed as { spaceIdentifiers?: unknown };
  const save: ClearedRoomSave = {
    spaceIdentifiers: spaceIdentifiersFrom(record.spaceIdentifiers),
  };
  return save;
}

function spaceIdentifiersFrom(value: unknown): string[] {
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

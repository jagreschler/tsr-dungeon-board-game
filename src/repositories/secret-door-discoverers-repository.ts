export const SECRET_DOOR_DISCOVERERS_STORAGE_KEY =
  "dungeon.secret-door-discoverers";

export type DoorStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type StoredSecretDoorDiscoverers = Record<string, string[]>;

export function readSecretDoorDiscoverersFromStore(
  store: DoorStore,
): StoredSecretDoorDiscoverers {
  const raw = store.getItem(SECRET_DOOR_DISCOVERERS_STORAGE_KEY);
  if (raw === null || raw === "") {
    const empty: StoredSecretDoorDiscoverers = {};
    return empty;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const empty: StoredSecretDoorDiscoverers = {};
    return empty;
  }

  return validateStoredSecretDoorDiscoverers(parsed);
}

export function writeSecretDoorDiscoverersToStore(
  store: DoorStore,
  discoverers: StoredSecretDoorDiscoverers,
): void {
  store.setItem(
    SECRET_DOOR_DISCOVERERS_STORAGE_KEY,
    JSON.stringify(discoverers),
  );
}

export function validateStoredSecretDoorDiscoverers(
  parsed: unknown,
): StoredSecretDoorDiscoverers {
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    Array.isArray(parsed) === true
  ) {
    const empty: StoredSecretDoorDiscoverers = {};
    return empty;
  }

  const discoverers: StoredSecretDoorDiscoverers = {};
  for (const [identifier, value] of Object.entries(parsed)) {
    if (identifier === "") {
      continue;
    }
    const names = validatePlayerNames(value);
    if (names.length === 0) {
      continue;
    }
    discoverers[identifier] = names;
  }
  return discoverers;
}

function validatePlayerNames(value: unknown): string[] {
  if (Array.isArray(value) === false) {
    return [];
  }

  const names: string[] = [];
  for (const entry of value) {
    if (typeof entry !== "string" || entry === "") {
      continue;
    }
    if (names.includes(entry) === true) {
      continue;
    }
    names.push(entry);
  }
  return names;
}

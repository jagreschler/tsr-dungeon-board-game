import type { TreasureCard } from "../models/treasure-card.ts";
import { validateTreasureCards } from "./validate-treasure-cards.ts";

export const DROPPED_TREASURE_STORAGE_KEY = "dungeon.dropped-treasure";

export type DroppedTreasureStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type StoredDroppedTreasure = {
  rooms: Record<string, TreasureCard[]>;
};

export function readDroppedTreasureFromStore(
  store: DroppedTreasureStore,
): StoredDroppedTreasure {
  const raw = store.getItem(DROPPED_TREASURE_STORAGE_KEY);
  if (raw === null || raw === "") {
    const empty: StoredDroppedTreasure = { rooms: {} };
    return empty;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    const empty: StoredDroppedTreasure = { rooms: {} };
    return empty;
  }

  return validateStoredDroppedTreasure(parsed);
}

export function writeDroppedTreasureToStore(
  store: DroppedTreasureStore,
  rooms: Record<string, TreasureCard[]>,
): void {
  const storedDroppedTreasure: StoredDroppedTreasure = { rooms };
  store.setItem(
    DROPPED_TREASURE_STORAGE_KEY,
    JSON.stringify(storedDroppedTreasure),
  );
}

export function validateStoredDroppedTreasure(
  parsed: unknown,
): StoredDroppedTreasure {
  if (typeof parsed !== "object" || parsed === null) {
    const empty: StoredDroppedTreasure = { rooms: {} };
    return empty;
  }

  const record = parsed as { rooms?: unknown };
  const storedDroppedTreasure: StoredDroppedTreasure = {
    rooms: validateDroppedRooms(record.rooms),
  };
  return storedDroppedTreasure;
}

function validateDroppedRooms(value: unknown): Record<string, TreasureCard[]> {
  if (
    typeof value !== "object" ||
    value === null ||
    Array.isArray(value) === true
  ) {
    return {};
  }

  const rooms: Record<string, TreasureCard[]> = {};
  for (const [spaceIdentifier, entry] of Object.entries(value)) {
    if (spaceIdentifier === "") {
      continue;
    }
    const cards = validateTreasureCards(entry);
    if (cards.length === 0) {
      continue;
    }
    rooms[spaceIdentifier] = cards;
  }
  return rooms;
}

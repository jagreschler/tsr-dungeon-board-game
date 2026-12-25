import type { Level } from "../models/level.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import { validateTreasureCards } from "./validate-treasure-cards.ts";

export const TREASURE_DECKS_STORAGE_KEY = "dungeon.treasure-decks";

export type TreasureDecksStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type StoredTreasureDecks = Record<Level, readonly TreasureCard[]>;

export function readTreasureDecksFromStore(
  store: TreasureDecksStore,
): StoredTreasureDecks | undefined {
  const raw = store.getItem(TREASURE_DECKS_STORAGE_KEY);
  if (raw === null || raw === "") {
    return undefined;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return undefined;
  }

  return validateStoredTreasureDecks(parsed);
}

export function writeTreasureDecksToStore(
  store: TreasureDecksStore,
  decks: StoredTreasureDecks,
): void {
  store.setItem(TREASURE_DECKS_STORAGE_KEY, JSON.stringify(decks));
}

function validateStoredTreasureDecks(
  parsed: unknown,
): StoredTreasureDecks | undefined {
  if (typeof parsed !== "object" || parsed === null) {
    return undefined;
  }

  const record = parsed as Partial<Record<Level, unknown>>;
  const levels: Level[] = [1, 2, 3, 4, 5, 6];
  for (const level of levels) {
    if (Array.isArray(record[level]) === false) {
      return undefined;
    }
  }

  const storedTreasureDecks: StoredTreasureDecks = {
    1: validateTreasureCards(record[1]),
    2: validateTreasureCards(record[2]),
    3: validateTreasureCards(record[3]),
    4: validateTreasureCards(record[4]),
    5: validateTreasureCards(record[5]),
    6: validateTreasureCards(record[6]),
  };
  return storedTreasureDecks;
}

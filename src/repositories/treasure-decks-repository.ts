import type { Level } from "../models/level.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import { validateTreasureCards } from "./validate-treasure-cards.ts";

export const TREASURE_DECKS_STORAGE_KEY = "dungeon.treasure-decks";

export type TreasureDecksStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type StoredTreasureDecks = Record<Level, TreasureCard[]>;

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
  const storedTreasureDecks: StoredTreasureDecks = {
    1: Array.from(decks[1]),
    2: Array.from(decks[2]),
    3: Array.from(decks[3]),
    4: Array.from(decks[4]),
    5: Array.from(decks[5]),
    6: Array.from(decks[6]),
  };
  store.setItem(
    TREASURE_DECKS_STORAGE_KEY,
    JSON.stringify(storedTreasureDecks),
  );
}

function validateStoredTreasureDecks(
  parsed: unknown,
): StoredTreasureDecks | undefined {
  if (typeof parsed !== "object" || parsed === null) {
    return undefined;
  }

  const record = parsed as {
    1?: unknown;
    2?: unknown;
    3?: unknown;
    4?: unknown;
    5?: unknown;
    6?: unknown;
  };
  const level1 = validateLevelCards(record[1]);
  const level2 = validateLevelCards(record[2]);
  const level3 = validateLevelCards(record[3]);
  const level4 = validateLevelCards(record[4]);
  const level5 = validateLevelCards(record[5]);
  const level6 = validateLevelCards(record[6]);
  if (
    level1 === undefined ||
    level2 === undefined ||
    level3 === undefined ||
    level4 === undefined ||
    level5 === undefined ||
    level6 === undefined
  ) {
    return undefined;
  }

  const storedTreasureDecks: StoredTreasureDecks = {
    1: level1,
    2: level2,
    3: level3,
    4: level4,
    5: level5,
    6: level6,
  };
  return storedTreasureDecks;
}

function validateLevelCards(value: unknown): TreasureCard[] | undefined {
  if (Array.isArray(value) === false) {
    return undefined;
  }
  return validateTreasureCards(value);
}

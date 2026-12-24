import type { TreasureCard } from "../models/treasure-card.ts";
import { validateTreasureCards } from "./validate-treasure-cards.ts";

export const HERO_TREASURE_STORAGE_KEY = "dungeon.hero-treasure";

export type HeroTreasureStore = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
};

export type StoredHeroTreasure = {
  cards: TreasureCard[];
};

export function readHeroTreasureFromStore(
  store: HeroTreasureStore,
): TreasureCard[] {
  const raw = store.getItem(HERO_TREASURE_STORAGE_KEY);
  if (raw === null || raw === "") {
    return [];
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }

  return validateStoredHeroTreasure(parsed);
}

export function writeHeroTreasureToStore(
  store: HeroTreasureStore,
  cards: readonly TreasureCard[],
): void {
  const storedCards = Array.from(cards);
  const storedHeroTreasure: StoredHeroTreasure = { cards: storedCards };
  store.setItem(
    HERO_TREASURE_STORAGE_KEY,
    JSON.stringify(storedHeroTreasure),
  );
}

function validateStoredHeroTreasure(parsed: unknown): TreasureCard[] {
  if (typeof parsed !== "object" || parsed === null) {
    return [];
  }

  const record = parsed as { cards?: unknown };
  return validateTreasureCards(record.cards);
}

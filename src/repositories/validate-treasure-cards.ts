import type { TreasureCard } from "../models/treasure-card.ts";

export function validateTreasureCards(value: unknown): TreasureCard[] {
  if (Array.isArray(value) === false) {
    return [];
  }

  const cards: TreasureCard[] = [];
  for (const entry of value) {
    const card = validateTreasureCard(entry);
    if (card === undefined) {
      continue;
    }
    cards.push(card);
  }
  return cards;
}

function validateTreasureCard(value: unknown): TreasureCard | undefined {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const record = value as { name?: unknown; gold?: unknown };
  if (typeof record.name !== "string" || record.name === "") {
    return undefined;
  }
  if (
    typeof record.gold !== "number" ||
    Number.isFinite(record.gold) === false
  ) {
    return undefined;
  }

  const card: TreasureCard = {
    name: record.name,
    gold: record.gold,
  };
  return card;
}

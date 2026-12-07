import type { TreasureCard } from "../models/treasure-card.ts";

export function copies(
  name: string,
  gold: number,
  count: number,
): TreasureCard[] {
  const cards: TreasureCard[] = [];
  for (let index = 0; index < count; index += 1) {
    const card: TreasureCard = { name, gold };
    cards.push(card);
  }
  return cards;
}

export function pile(
  groups: readonly TreasureCard[][],
): readonly TreasureCard[] {
  const cards: TreasureCard[] = [];
  for (const group of groups) {
    for (const card of group) {
      cards.push(card);
    }
  }
  return cards;
}

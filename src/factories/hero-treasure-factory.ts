import { HeroTreasure } from "../models/hero-treasure.ts";
import type { TreasureCard } from "../models/treasure-card.ts";

export function createHeroTreasure(
  cards: readonly TreasureCard[],
): HeroTreasure {
  const heroTreasure = new HeroTreasure();
  for (const card of cards) {
    heroTreasure.receive(card);
  }
  return heroTreasure;
}

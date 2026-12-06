import type { TreasureCard } from "./treasure-card.ts";

export class HeroTreasure {
  private readonly cards: TreasureCard[] = [];

  receive(card: TreasureCard): void {
    this.cards.push(card);
  }

  surrenderCheapest(count: number): TreasureCard[] {
    if (count <= 0) {
      return [];
    }
    const ranked = [...this.cards];
    ranked.sort(lowerGold);
    const released = ranked.slice(0, count);
    const kept: TreasureCard[] = [];
    for (const card of this.cards) {
      const dropped = released.includes(card);
      if (dropped === false) {
        kept.push(card);
      }
    }
    this.cards.length = 0;
    for (const card of kept) {
      this.cards.push(card);
    }
    return released;
  }

  heldCards(): readonly TreasureCard[] {
    return [...this.cards];
  }

  goldTotal(): number {
    let total = 0;
    for (const card of this.cards) {
      total += card.gold;
    }
    return total;
  }
}

function lowerGold(left: TreasureCard, right: TreasureCard): number {
  return left.gold - right.gold;
}

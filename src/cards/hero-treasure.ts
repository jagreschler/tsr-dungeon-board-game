import type { TreasureCard } from "./treasure-card.ts";

export class HeroTreasure {
  private readonly cards: TreasureCard[] = [];

  receive(card: TreasureCard): void {
    this.cards.push(card);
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

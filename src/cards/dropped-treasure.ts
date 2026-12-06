import type { TreasureCard } from "./treasure-card.ts";

export class DroppedTreasure {
  private readonly cardsByRoom = new Map<string, TreasureCard[]>();

  place(spaceIdentifier: string, cards: readonly TreasureCard[]): void {
    if (cards.length === 0) {
      return;
    }
    const already = this.cardsByRoom.get(spaceIdentifier);
    const pile = already === undefined ? [] : [...already];
    for (const card of cards) {
      pile.push(card);
    }
    this.cardsByRoom.set(spaceIdentifier, pile);
  }

  collect(spaceIdentifier: string): TreasureCard[] {
    const pile = this.cardsByRoom.get(spaceIdentifier);
    this.cardsByRoom.delete(spaceIdentifier);
    if (pile === undefined) {
      return [];
    }
    return [...pile];
  }
}

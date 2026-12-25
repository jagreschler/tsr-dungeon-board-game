import {
  readDroppedTreasureFromStore,
  writeDroppedTreasureToStore,
  type DroppedTreasureStore,
} from "./dropped-treasure-repository.ts";
import type { TreasureCard } from "../models/treasure-card.ts";

export class DroppedTreasure {
  private readonly cardsByRoom = new Map<string, TreasureCard[]>();
  private readonly droppedTreasureStore: DroppedTreasureStore;

  constructor(droppedTreasureStore: DroppedTreasureStore) {
    this.droppedTreasureStore = droppedTreasureStore;
    const storedDroppedTreasure = readDroppedTreasureFromStore(
      this.droppedTreasureStore,
    );
    for (const [spaceIdentifier, cards] of Object.entries(
      storedDroppedTreasure.rooms,
    )) {
      this.cardsByRoom.set(spaceIdentifier, Array.from(cards));
    }
  }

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
    this.write();
  }

  droppedCards(): TreasureCard[] {
    const cards: TreasureCard[] = [];
    for (const pile of this.cardsByRoom.values()) {
      for (const card of pile) {
        cards.push(card);
      }
    }
    return cards;
  }

  collect(spaceIdentifier: string): TreasureCard[] {
    const pile = this.cardsByRoom.get(spaceIdentifier);
    if (pile === undefined) {
      return [];
    }
    this.cardsByRoom.delete(spaceIdentifier);
    this.write();
    const collected = Array.from(pile);
    return collected;
  }

  private write(): void {
    const rooms: Record<string, TreasureCard[]> = {};
    for (const [spaceIdentifier, cards] of this.cardsByRoom) {
      rooms[spaceIdentifier] = Array.from(cards);
    }
    writeDroppedTreasureToStore(this.droppedTreasureStore, rooms);
  }
}

import {
  readDroppedTreasureFromStore,
  writeDroppedTreasureToStore,
  type DroppedTreasureStore,
} from "../repositories/dropped-treasure-repository.ts";
import type { TreasureCard } from "./treasure-card.ts";

export class DroppedTreasure {
  private readonly cardsByRoom = new Map<string, TreasureCard[]>();

  constructor(private readonly droppedTreasureStore: DroppedTreasureStore) {
    const storedDroppedTreasure = readDroppedTreasureFromStore(
      this.droppedTreasureStore,
    );
    for (const [spaceIdentifier, cards] of Object.entries(
      storedDroppedTreasure.rooms,
    )) {
      this.cardsByRoom.set(spaceIdentifier, Array.from(cards));
    }
  }

  dropTreasure(spaceIdentifier: string, cards: readonly TreasureCard[]): void {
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

  pickUpTreasure(spaceIdentifier: string): TreasureCard[] {
    const pile = this.cardsByRoom.get(spaceIdentifier);
    if (pile === undefined) {
      return [];
    }
    this.cardsByRoom.delete(spaceIdentifier);
    this.write();
    const pickedUp = Array.from(pile);
    return pickedUp;
  }

  private write(): void {
    const rooms: Record<string, TreasureCard[]> = {};
    for (const [spaceIdentifier, cards] of this.cardsByRoom) {
      rooms[spaceIdentifier] = Array.from(cards);
    }
    writeDroppedTreasureToStore(this.droppedTreasureStore, rooms);
  }
}

import type { GameContext } from "../contexts/game-context.ts";
import {
  readDroppedTreasureFromStore,
  writeDroppedTreasureToStore,
} from "../repositories/dropped-treasure-repository.ts";
import type { TreasureCard } from "./treasure-card.ts";

export class DroppedTreasure {
  private readonly cardsByRoom = new Map<string, TreasureCard[]>();

  constructor(private readonly gameContext: GameContext) {
    const droppedTreasureStore = gameContext.droppedTreasureStore;
    const storedDroppedTreasure = readDroppedTreasureFromStore(
      droppedTreasureStore,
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
    const droppedTreasureStore = this.gameContext.droppedTreasureStore;
    writeDroppedTreasureToStore(droppedTreasureStore, rooms);
  }
}

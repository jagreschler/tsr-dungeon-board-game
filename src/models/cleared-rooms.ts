import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import {
  readClearedRoomsFromStore,
  writeClearedRoomsToStore,
} from "../repositories/cleared-room-repository.ts";

export class ClearedRooms {
  private readonly identifiers = new Set<string>();
  private readonly clearedRoomStore: ClearedRoomStore;

  constructor(clearedRoomStore: ClearedRoomStore) {
    this.clearedRoomStore = clearedRoomStore;
    for (const spaceIdentifier of readClearedRoomsFromStore(clearedRoomStore)) {
      this.identifiers.add(spaceIdentifier);
    }
  }

  markCleared(spaceIdentifier: string): void {
    if (this.identifiers.has(spaceIdentifier) === true) {
      return;
    }
    this.identifiers.add(spaceIdentifier);
    this.write();
  }

  has(spaceIdentifier: string): boolean {
    return this.identifiers.has(spaceIdentifier);
  }

  spaceIdentifiers(): readonly string[] {
    const identifiers = Array.from(this.identifiers);
    return identifiers;
  }

  private write(): void {
    writeClearedRoomsToStore(this.clearedRoomStore, this.spaceIdentifiers());
  }
}

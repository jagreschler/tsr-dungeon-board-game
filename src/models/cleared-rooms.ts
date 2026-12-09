import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { RoomCleared } from "../events/room-cleared.ts";
import {
  readClearedRoomsFromStore,
  writeClearedRoomsToStore,
} from "../repositories/cleared-room-repository.ts";

export class ClearedRooms extends EventTarget {
  private readonly identifiers = new Set<string>();

  constructor(private readonly gameContext: GameContext) {
    super();
    const clearedRoomStore = gameContext.clearedRoomStore;
    for (const spaceIdentifier of readClearedRoomsFromStore(clearedRoomStore)) {
      this.identifiers.add(spaceIdentifier);
    }
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      this.markCleared(event.spaceIdentifier);
    });
  }

  markCleared(spaceIdentifier: string): void {
    if (this.identifiers.has(spaceIdentifier) === true) {
      return;
    }

    this.identifiers.add(spaceIdentifier);
    this.write();
    this.dispatchEvent(new RoomCleared(spaceIdentifier));
  }

  has(spaceIdentifier: string): boolean {
    return this.identifiers.has(spaceIdentifier);
  }

  spaceIdentifiers(): readonly string[] {
    const identifiers = Array.from(this.identifiers);
    return identifiers;
  }

  private write(): void {
    const clearedRoomStore = this.gameContext.clearedRoomStore;
    writeClearedRoomsToStore(clearedRoomStore, this.spaceIdentifiers());
  }
}

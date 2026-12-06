import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { RoomCleared } from "../events/room-cleared.ts";

export class ClearedRooms extends EventTarget {
  private readonly identifiers = new Set<string>();

  listenForMonsterKilled(fight: EventTarget): void {
    listen(fight, MonsterKilled, (event) => {
      this.markCleared(event.spaceIdentifier);
    });
  }

  markCleared(spaceIdentifier: string): void {
    if (this.identifiers.has(spaceIdentifier)) {
      return;
    }

    this.identifiers.add(spaceIdentifier);
    this.dispatchEvent(new RoomCleared(spaceIdentifier));
  }

  has(spaceIdentifier: string): boolean {
    return this.identifiers.has(spaceIdentifier);
  }

  spaceIdentifiers(): readonly string[] {
    return [...this.identifiers];
  }
}

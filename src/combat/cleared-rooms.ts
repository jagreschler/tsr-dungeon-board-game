import {
  EVENT_MONSTER_KILLED,
  MonsterKilled,
} from "../events/monster-killed.ts";
import { RoomCleared } from "../events/room-cleared.ts";

export class ClearedRooms extends EventTarget {
  private readonly identifiers = new Set<string>();

  listenForMonsterKilled(fight: EventTarget): void {
    fight.addEventListener(EVENT_MONSTER_KILLED, (event) => {
      if ((event instanceof MonsterKilled) === false) {
        return;
      }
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

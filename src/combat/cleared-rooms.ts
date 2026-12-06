import { EVENT_MONSTER_KILLED, monsterFightDetail } from "../events/monster-fight-detail.ts";
import { EVENT_ROOM_CLEARED, type RoomClearedDetail } from "../events/room-cleared.ts";

export class ClearedRooms extends EventTarget {
  private readonly identifiers = new Set<string>();

  listenForMonsterKilled(fight: EventTarget): void {
    fight.addEventListener(EVENT_MONSTER_KILLED, (event) => {
      const detail = monsterFightDetail(event);
      if (detail === undefined) {
        return;
      }
      this.markCleared(detail.spaceIdentifier);
    });
  }

  markCleared(spaceIdentifier: string): void {
    if (this.identifiers.has(spaceIdentifier)) {
      return;
    }

    this.identifiers.add(spaceIdentifier);
    const cleared: RoomClearedDetail = { spaceIdentifier };
    this.dispatchEvent(
      new CustomEvent<RoomClearedDetail>(EVENT_ROOM_CLEARED, {
        detail: cleared,
      }),
    );
  }

  has(spaceIdentifier: string): boolean {
    return this.identifiers.has(spaceIdentifier);
  }

  spaceIdentifiers(): readonly string[] {
    return [...this.identifiers];
  }
}

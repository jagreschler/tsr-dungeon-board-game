import { buildBoard } from "../board/build-board.ts";
import type { Board } from "../board/board.ts";
import { createConnection } from "../board/connection.ts";
import { createRoom, createSpace } from "../board/space.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import { listSpacesAHeroCanMoveTo } from "../movement/list-spaces-a-hero-can-move-to.ts";
import { FairDie } from "../secret-doors/die.ts";
import { buildGameContextForTest } from "./build-game-context-for-test.ts";

const roomIdentifier = "gold-room";

export class MemoryClearedRoomStore implements ClearedRoomStore {
  private readonly values = new Map<string, string>();

  getItem(key: string): string | null {
    const value = this.values.get(key);
    if (value === undefined) {
      return null;
    }
    return value;
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value);
  }
}

export function corridorRoomCorridor(): Board {
  return buildBoard(
    [
      createSpace("near", "corridor"),
      createRoom(roomIdentifier, 1),
      createSpace("far", "corridor"),
    ],
    [
      createConnection("near", roomIdentifier, "door"),
      createConnection(roomIdentifier, "far", "door"),
    ],
  );
}

export function canWalkThroughTheRoom(cleared: ClearedRooms): boolean {
  const open = listSpacesAHeroCanMoveTo(
    corridorRoomCorridor(),
    "near",
    [],
    [],
    cleared.spaceIdentifiers(),
  );
  return open.has("far");
}

export function clearTheRoom(store: ClearedRoomStore): void {
  const die = new FairDie();
  const gameContext = buildGameContextForTest(die, { clearedRoomStore: store });
  const cleared = gameContext.clearedRooms;
  cleared.markCleared(roomIdentifier);
}

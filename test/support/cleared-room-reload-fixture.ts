import { buildBoard } from "../../src/factories/board-factory.ts";
import type { Board } from "../../src/models/board.ts";
import { createConnection } from "../../src/factories/connection-factory.ts";
import { createRoom, createSpace } from "../../src/factories/space-factory.ts";
import type { ClearedRooms } from "../../src/repositories/cleared-rooms.ts";
import { FairDie } from "../../src/models/die.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";
import type { ClearedRoomStore } from "../../src/repositories/cleared-room-repository.ts";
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
  const board = corridorRoomCorridor();
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(board);
  const stepCounts = spacesAHeroCanMoveToQuery.call(
    "near",
    [],
    [],
    cleared.spaceIdentifiers(),
  );
  const open = new Set(stepCounts.keys());
  return open.has("far");
}

export function clearTheRoom(store: ClearedRoomStore): void {
  const die = new FairDie();
  const gameContext = buildGameContextForTest(die, { clearedRoomStore: store });
  const cleared = gameContext.clearedRooms;
  cleared.markCleared(roomIdentifier);
}

import { describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { createRoom } from "../../src/factories/space-factory.ts";
import { prepareDungeonSession } from "../../src/factories/prepare-dungeon-session.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { roomIdentifier } from "../support/dropped-treasure-fixture.ts";

function oneRoomBoard(): Board {
  const board: Board = {
    spaces: [createRoom(roomIdentifier, 1)],
    connections: [],
  };
  return board;
}

describe("a hero-treasure repository", () => {
  it("starts with no cards when its stored data is missing or corrupt", () => {
    const missingStore = new MemoryStore();
    const missing = prepareDungeonSession(
      createPiece("hero", "hero", roomIdentifier),
      oneRoomBoard(),
      {
        characterClass: "hero",
        heroTreasureStore: missingStore,
      },
    );
    const missingHeld = missing.heroTreasure.heldCards();
    expect(missingHeld.length).toBe(0);
    expect(missing.heroTreasure.goldTotal()).toBe(0);

    const store = new MemoryStore();
    store.setItem("dungeon.hero-treasure", "{");
    const corrupt = prepareDungeonSession(
      createPiece("hero", "hero", roomIdentifier),
      oneRoomBoard(),
      {
        characterClass: "hero",
        heroTreasureStore: store,
      },
    );
    const corruptHeld = corrupt.heroTreasure.heldCards();
    expect(corruptHeld.length).toBe(0);
    expect(corrupt.heroTreasure.goldTotal()).toBe(0);
  });
});

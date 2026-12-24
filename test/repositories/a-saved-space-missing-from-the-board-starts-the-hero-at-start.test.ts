import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { readBoardPositionsFromStore } from "../../src/repositories/board-position-repository.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";

describe("a saved space missing from the board", () => {
  it("starts the hero on the Main Staircase and writes that space", () => {
    const store = new MemoryStore();
    store.setItem(
      "board.positions",
      JSON.stringify({
        positions: { hero: "space-that-is-gone" },
      }),
    );
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      boardPositionStore: store,
    });
    const turn = session.heroTurnState();
    expect(turn.piece.spaceIdentifier).toBe("main-staircase");

    const positions = readBoardPositionsFromStore(store);
    expect(positions.hero).toBe("main-staircase");
  });
});

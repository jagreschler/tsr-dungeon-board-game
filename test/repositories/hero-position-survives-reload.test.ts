import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";

describe("hero position", () => {
  it("is still the space the hero moved to after a reload", () => {
    const store = new MemoryStore();
    const first = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      boardPositionStore: store,
    });
    first.moveTo("corridor-1098-942");
    const moved = first.heroTurnState();
    expect(moved.piece.spaceIdentifier).toBe("corridor-1098-942");

    const reloaded = new DungeonSession(
      dungeonBoard,
      dungeonLayout,
      heroPiece,
      {
        boardPositionStore: store,
      },
    );
    const loaded = reloaded.heroTurnState();
    expect(loaded.piece.spaceIdentifier).toBe("corridor-1098-942");
  });
});

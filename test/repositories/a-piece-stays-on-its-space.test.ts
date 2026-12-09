import { describe, expect, it } from "vitest";
import {
  readBoardPositionsFromStore,
  writeBoardPositionsToStore,
} from "../../src/repositories/board-position-repository.ts";
import type { BoardPositions } from "../../src/repositories/board-position-repository.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";

describe("a board position", () => {
  it("is still there when the same store is read again", () => {
    const store = new MemoryStore();
    const positions: BoardPositions = { pawn: "hall" };
    writeBoardPositionsToStore(store, positions);

    const readBack = readBoardPositionsFromStore(store);

    expect(readBack.pawn).toBe("hall");
  });
});

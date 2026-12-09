import { describe, expect, it } from "vitest";
import {
  readBoardPositionsFromStore,
  writeBoardPositionToStore,
  writeBoardPositionsToStore,
} from "../../src/repositories/board-position-repository.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";

describe("writing one piece", () => {
  it("leaves the other pieces where they are", () => {
    const store = new MemoryStore();
    writeBoardPositionsToStore(store, { pawn: "hall", knight: "gate" });

    writeBoardPositionToStore(store, "pawn", "stair");

    const readBack = readBoardPositionsFromStore(store);
    expect(readBack.pawn).toBe("stair");
    expect(readBack.knight).toBe("gate");
  });
});

import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { FairDie } from "../../src/models/die.ts";
import { SavedSpaceQuery } from "../../src/queries/saved-space-query.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

describe("SavedSpaceQuery", () => {
  it("returns the saved space when it is on the board", () => {
    const store = new MemoryStore();
    store.setItem(
      "board.positions",
      JSON.stringify({
        positions: { hero: "corridor-1098-942" },
      }),
    );
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
      boardPositionStore: store,
    });
    const savedSpaceQuery = new SavedSpaceQuery(gameContext);
    const space = savedSpaceQuery.call("hero");

    expect(space === undefined).toBe(false);
    if (space === undefined) {
      return;
    }
    expect(space.identifier).toBe("corridor-1098-942");
  });

  it("returns undefined when nothing is saved", () => {
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    const savedSpaceQuery = new SavedSpaceQuery(gameContext);
    const space = savedSpaceQuery.call("hero");

    expect(space).toBe(undefined);
  });

  it("returns undefined when the saved space is not on the board", () => {
    const store = new MemoryStore();
    store.setItem(
      "board.positions",
      JSON.stringify({
        positions: { hero: "space-that-is-gone" },
      }),
    );
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
      boardPositionStore: store,
    });
    const savedSpaceQuery = new SavedSpaceQuery(gameContext);
    const space = savedSpaceQuery.call("hero");

    expect(space).toBe(undefined);
  });
});

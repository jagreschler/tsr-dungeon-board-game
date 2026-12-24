import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../../../src/catalogs/dungeon-board.ts";
import { dungeonTraces } from "../../../../src/catalogs/map-data/dungeon-traces.ts";

describe("board corridors", () => {
  it("links every corridor to at least one space", () => {
    const corridors = dungeonBoard.spaces.filter((space) => {
      return space.kind === "corridor";
    });
    const linked = new Set<string>();

    for (const connection of dungeonBoard.connections) {
      linked.add(connection.fromSpaceIdentifier);
      linked.add(connection.toSpaceIdentifier);
    }

    expect(corridors.length > 0).toBe(true);
    for (const corridor of corridors) {
      expect(linked.has(corridor.identifier), corridor.identifier).toBe(true);
    }
  });

  it("does not give the southwest gold flagstone 1018-1011 a level", () => {
    const space = dungeonTraces.find((trace) => {
      return trace.identifier === "corridor-1018-1011";
    });

    expect(space === undefined).toBe(false);
    if (space !== undefined) {
      expect("level" in space).toBe(false);
    }
  });
});

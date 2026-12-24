import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpacesByKindQuery } from "../../src/queries/spaces-by-kind-query.ts";

describe("SpacesByKindQuery", () => {
  it("returns only spaces of the requested kind", () => {
    const spacesByKindQuery = new SpacesByKindQuery(dungeonBoard);
    const corridors = spacesByKindQuery.call("corridor");

    expect(corridors.length > 0).toBe(true);
    for (const corridor of corridors) {
      expect(corridor.kind).toBe("corridor");
    }
  });

  it("leaves other kinds out of the list", () => {
    const spacesByKindQuery = new SpacesByKindQuery(dungeonBoard);
    const rooms = spacesByKindQuery.call("room");
    const corridorAmongRooms = rooms.find((space) => {
      return space.identifier === "corridor-1098-942";
    });

    expect(corridorAmongRooms).toBe(undefined);
  });
});

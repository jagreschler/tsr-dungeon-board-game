import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { OccupiedLevel1RoomQuery } from "../../src/queries/occupied-level-1-room-query.ts";

describe("OccupiedLevel1RoomQuery", () => {
  it("is true only for Level 1 rooms", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const occupiedLevel1RoomQuery = new OccupiedLevel1RoomQuery();
    const levelOneRoom = spaceQuery.call("room-level-01-caramel-09");
    const levelThreeRoom = spaceQuery.call("room-level-03-orange-01");
    const levelOneOccupied = occupiedLevel1RoomQuery.call(levelOneRoom);
    const levelThreeOccupied = occupiedLevel1RoomQuery.call(levelThreeRoom);

    expect(levelOneOccupied).toBe(true);
    expect(levelThreeOccupied).toBe(false);
  });

  it("is false for Start, corridors, and chambers", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const occupiedLevel1RoomQuery = new OccupiedLevel1RoomQuery();
    const start = spaceQuery.call("main-staircase");
    const corridor = spaceQuery.call("corridor-1098-942");
    const chamber = spaceQuery.call("kitchen");
    const startOccupied = occupiedLevel1RoomQuery.call(start);
    const corridorOccupied = occupiedLevel1RoomQuery.call(corridor);
    const chamberOccupied = occupiedLevel1RoomQuery.call(chamber);

    expect(startOccupied).toBe(false);
    expect(corridorOccupied).toBe(false);
    expect(chamberOccupied).toBe(false);
  });

  it("is false when the space is missing", () => {
    const occupiedLevel1RoomQuery = new OccupiedLevel1RoomQuery();
    const occupied = occupiedLevel1RoomQuery.call(undefined);

    expect(occupied).toBe(false);
  });
});

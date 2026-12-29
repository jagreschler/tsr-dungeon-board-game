import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { MonsterRoomQuery } from "../../src/queries/monster-room-query.ts";

describe("MonsterRoomQuery", () => {
  it("is true for a Level 1 room and a Level 2 room", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const monsterRoomQuery = new MonsterRoomQuery();
    const levelOneRoom = spaceQuery.call("room-level-01-caramel-09");
    const levelTwoRoom = spaceQuery.call("room-level-02-green-01");
    const levelOneMonsterRoom = monsterRoomQuery.call(levelOneRoom);
    const levelTwoMonsterRoom = monsterRoomQuery.call(levelTwoRoom);

    expect(levelOneMonsterRoom).toBe(true);
    expect(levelTwoMonsterRoom).toBe(true);
  });

  it("is false for a Level 3 room, a chamber, a corridor, and a missing space", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const monsterRoomQuery = new MonsterRoomQuery();
    const levelThreeRoom = spaceQuery.call("room-level-03-orange-01");
    const chamber = spaceQuery.call("kitchen");
    const corridor = spaceQuery.call("corridor-1098-942");
    const levelThreeMonsterRoom = monsterRoomQuery.call(levelThreeRoom);
    const chamberMonsterRoom = monsterRoomQuery.call(chamber);
    const corridorMonsterRoom = monsterRoomQuery.call(corridor);
    const missingMonsterRoom = monsterRoomQuery.call(undefined);

    expect(levelThreeMonsterRoom).toBe(false);
    expect(chamberMonsterRoom).toBe(false);
    expect(corridorMonsterRoom).toBe(false);
    expect(missingMonsterRoom).toBe(false);
  });
});

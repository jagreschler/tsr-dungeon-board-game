import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { MonsterRoomQuery } from "../../src/queries/monster-room-query.ts";

describe("MonsterRoomQuery", () => {
  it("is true for a Level 1 room, a Level 2 room, a Level 3 room, a Level 4 room, a Level 5 room, and a Level 6 room", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const monsterRoomQuery = new MonsterRoomQuery();
    const levelOneRoom = spaceQuery.call("room-level-01-caramel-09");
    const levelTwoRoom = spaceQuery.call("room-level-02-green-01");
    const levelThreeRoom = spaceQuery.call("room-level-03-orange-01");
    const levelFourRoom = spaceQuery.call("room-level-04-purple-02");
    const levelFiveRoom = spaceQuery.call("room-level-05-red-02");
    const levelSixRoom = spaceQuery.call("room-level-06-blue-02");
    const levelOneMonsterRoom = monsterRoomQuery.call(levelOneRoom);
    const levelTwoMonsterRoom = monsterRoomQuery.call(levelTwoRoom);
    const levelThreeMonsterRoom = monsterRoomQuery.call(levelThreeRoom);
    const levelFourMonsterRoom = monsterRoomQuery.call(levelFourRoom);
    const levelFiveMonsterRoom = monsterRoomQuery.call(levelFiveRoom);
    const levelSixMonsterRoom = monsterRoomQuery.call(levelSixRoom);

    expect(levelOneMonsterRoom).toBe(true);
    expect(levelTwoMonsterRoom).toBe(true);
    expect(levelThreeMonsterRoom).toBe(true);
    expect(levelFourMonsterRoom).toBe(true);
    expect(levelFiveMonsterRoom).toBe(true);
    expect(levelSixMonsterRoom).toBe(true);
  });

  it("is false for a chamber, a corridor, and a missing space", () => {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const monsterRoomQuery = new MonsterRoomQuery();
    const chamber = spaceQuery.call("kitchen");
    const corridor = spaceQuery.call("corridor-1098-942");
    const chamberMonsterRoom = monsterRoomQuery.call(chamber);
    const corridorMonsterRoom = monsterRoomQuery.call(corridor);
    const missingMonsterRoom = monsterRoomQuery.call(undefined);

    expect(chamberMonsterRoom).toBe(false);
    expect(corridorMonsterRoom).toBe(false);
    expect(missingMonsterRoom).toBe(false);
  });
});

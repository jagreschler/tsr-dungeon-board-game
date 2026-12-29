import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { MonsterRoomQuery } from "../../src/queries/monster-room-query.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";

export function reachableMonsterRoom(): string {
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
  const steps = spacesAHeroCanMoveToQuery.call(
    heroPiece.spaceIdentifier,
    [],
    [],
    [],
  );
  for (const spaceIdentifier of steps.keys()) {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(spaceIdentifier);
    const monsterRoomQuery = new MonsterRoomQuery();
    const monsterRoom = monsterRoomQuery.call(space);
    if (monsterRoom === true) {
      return spaceIdentifier;
    }
  }
  throw new Error("no Level 1 room in reach of Start");
}

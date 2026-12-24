import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { OccupiedLevel1RoomQuery } from "../../src/queries/occupied-level-1-room-query.ts";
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
    const occupiedLevel1RoomQuery = new OccupiedLevel1RoomQuery();
    const occupied = occupiedLevel1RoomQuery.call(space);
    if (occupied === true) {
      return spaceIdentifier;
    }
  }
  throw new Error("no Level 1 room in reach of Start");
}

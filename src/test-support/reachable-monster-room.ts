import { dungeonBoard } from "../board/dungeon-board.ts";
import { findSpace } from "../board/find-space.ts";
import { isOccupiedLevel1Room } from "../board/is-occupied-level-1-room.ts";
import { SpacesAHeroCanMoveToQuery } from "../queries/spaces-a-hero-can-move-to-query.ts";
import { heroPiece } from "../models/hero-piece.ts";

export function reachableMonsterRoom(): string {
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
  const steps = spacesAHeroCanMoveToQuery.call(
    heroPiece.spaceIdentifier,
    [],
    [],
    [],
  );
  for (const spaceIdentifier of steps.keys()) {
    const space = findSpace(dungeonBoard, spaceIdentifier);
    if (isOccupiedLevel1Room(space)) {
      return spaceIdentifier;
    }
  }
  throw new Error("no Level 1 room in reach of Start");
}

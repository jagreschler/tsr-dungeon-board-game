import type { Board } from "../models/board.ts";
import { SpaceQuery } from "./space-query.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { NeighborSpacesAHeroCanStepToQuery } from "./neighbor-spaces-a-hero-can-step-to-query.ts";
import {
  ReachableSpacesQuery,
  type ReachableSpacesRules,
} from "./reachable-spaces-query.ts";

export const SPACES_A_HERO_MAY_MOVE = 5;

export class SpacesAHeroCanMoveToQuery {
  private readonly board: Board;

  constructor(board: Board) {
    this.board = board;
  }

  call(
    fromSpaceIdentifier: string,
    foundSecretDoors: readonly SecretDoor[] = [],
    occupiedSpaceIdentifiers: readonly string[] = [],
    clearedRoomIdentifiers: readonly string[] = [],
  ): Map<string, number> {
    const rules = heroMoveReachabilityRules(
      this.board,
      fromSpaceIdentifier,
      foundSecretDoors,
      occupiedSpaceIdentifiers,
      clearedRoomIdentifiers,
    );
    const reachableSpacesQuery = new ReachableSpacesQuery(rules);
    return reachableSpacesQuery.call(
      fromSpaceIdentifier,
      SPACES_A_HERO_MAY_MOVE,
    );
  }
}

export function heroMoveReachabilityRules(
  board: Board,
  movingFromSpaceIdentifier: string,
  foundSecretDoors: readonly SecretDoor[] = [],
  occupiedSpaceIdentifiers: readonly string[] = [],
  clearedRoomIdentifiers: readonly string[] = [],
): ReachableSpacesRules {
  const neighborSpacesQuery = new NeighborSpacesAHeroCanStepToQuery(board);
  return {
    neighborsOf: (spaceIdentifier) => {
      const neighbors = neighborSpacesQuery.call(
        spaceIdentifier,
        foundSecretDoors,
      );
      const identifiers: string[] = [];
      for (const space of neighbors) {
        identifiers.push(space.identifier);
      }
      return identifiers;
    },
    isBlocked: (spaceIdentifier) => {
      return spaceIsBlockedByAnotherPawn(
        board,
        spaceIdentifier,
        movingFromSpaceIdentifier,
        occupiedSpaceIdentifiers,
      );
    },
    isStoppingSpace: (spaceIdentifier) => {
      return heroMovementEndsAt(
        board,
        spaceIdentifier,
        clearedRoomIdentifiers,
      );
    },
  };
}

function heroMovementEndsAt(
  board: Board,
  spaceIdentifier: string,
  clearedRoomIdentifiers: readonly string[],
): boolean {
  const spaceQuery = new SpaceQuery(board);
  const space = spaceQuery.call(spaceIdentifier);
  if (space === undefined) {
    return false;
  }
  if (space.kind === "room") {
    if (clearedRoomIdentifiers.includes(spaceIdentifier) === true) {
      return false;
    }
  }

  if (space.kind === "room" || space.kind === "chamber") {
    return true;
  }
  return false;
}

function spaceIsBlockedByAnotherPawn(
  board: Board,
  spaceIdentifier: string,
  movingFromSpaceIdentifier: string,
  occupiedSpaceIdentifiers: readonly string[],
): boolean {
  if (spaceIdentifier === movingFromSpaceIdentifier) {
    return false;
  }

  if (occupiedSpaceIdentifiers.includes(spaceIdentifier) === false) {
    return false;
  }

  const spaceQuery = new SpaceQuery(board);
  const space = spaceQuery.call(spaceIdentifier);
  if (space === undefined) {
    return true;
  }

  if (space.isStart === true) {
    return false;
  }

  if (space.kind === "chamber") {
    return false;
  }

  return true;
}

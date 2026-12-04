import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import type { FoundSecretDoor } from "./list-neighbor-spaces-a-hero-can-step-to.ts";
import { listNeighborSpacesAHeroCanStepTo } from "./list-neighbor-spaces-a-hero-can-step-to.ts";
import {
  listReachableSpaceStepCounts,
  type SpaceReachabilityRules,
} from "./list-reachable-space-identifiers.ts";

export const SPACES_A_HERO_MAY_MOVE = 5;

export function listSpacesAHeroCanMoveTo(
  board: Board,
  fromSpaceIdentifier: string,
  foundSecretDoors: readonly FoundSecretDoor[] = [],
  occupiedSpaceIdentifiers: readonly string[] = [],
): Set<string> {
  return new Set(
    listMoveStepCounts(
      board,
      fromSpaceIdentifier,
      foundSecretDoors,
      occupiedSpaceIdentifiers,
    ).keys(),
  );
}

export function listMoveStepCounts(
  board: Board,
  fromSpaceIdentifier: string,
  foundSecretDoors: readonly FoundSecretDoor[] = [],
  occupiedSpaceIdentifiers: readonly string[] = [],
): Map<string, number> {
  return listReachableSpaceStepCounts(
    fromSpaceIdentifier,
    SPACES_A_HERO_MAY_MOVE,
    heroMoveReachabilityRules(
      board,
      fromSpaceIdentifier,
      foundSecretDoors,
      occupiedSpaceIdentifiers,
    ),
  );
}

export function heroMoveReachabilityRules(
  board: Board,
  movingFromSpaceIdentifier: string,
  foundSecretDoors: readonly FoundSecretDoor[] = [],
  occupiedSpaceIdentifiers: readonly string[] = [],
): SpaceReachabilityRules {
  return {
    neighborsOf: (spaceIdentifier) => {
      const neighbors = listNeighborSpacesAHeroCanStepTo(
        board,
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
      return heroMovementEndsAt(board, spaceIdentifier);
    },
  };
}

function heroMovementEndsAt(board: Board, spaceIdentifier: string): boolean {
  const space = findSpace(board, spaceIdentifier);
  if (space === undefined) {
    return false;
  }

  return space.kind === "room" || space.kind === "chamber";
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

  const space = findSpace(board, spaceIdentifier);
  if (space === undefined) {
    return true;
  }

  if (space.isStart) {
    return false;
  }

  if (space.kind === "chamber") {
    return false;
  }

  return true;
}

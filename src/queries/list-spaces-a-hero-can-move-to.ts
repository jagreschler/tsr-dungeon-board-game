import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { NeighborSpacesAHeroCanStepTo } from "./neighbor-spaces-a-hero-can-step-to.ts";
import {
  ReachableSpaceStepCounts,
  type SpaceReachabilityRules,
} from "./reachable-space-step-counts.ts";

export const SPACES_A_HERO_MAY_MOVE = 5;

export function listSpacesAHeroCanMoveTo(
  board: Board,
  fromSpaceIdentifier: string,
  foundSecretDoors: readonly SecretDoor[] = [],
  occupiedSpaceIdentifiers: readonly string[] = [],
  clearedRoomIdentifiers: readonly string[] = [],
): Set<string> {
  const stepCounts = listStepCounts(
    board,
    fromSpaceIdentifier,
    foundSecretDoors,
    occupiedSpaceIdentifiers,
    clearedRoomIdentifiers,
  );
  return new Set(stepCounts.keys());
}

export function listStepCounts(
  board: Board,
  fromSpaceIdentifier: string,
  foundSecretDoors: readonly SecretDoor[] = [],
  occupiedSpaceIdentifiers: readonly string[] = [],
  clearedRoomIdentifiers: readonly string[] = [],
): Map<string, number> {
  const rules = heroMoveReachabilityRules(
    board,
    fromSpaceIdentifier,
    foundSecretDoors,
    occupiedSpaceIdentifiers,
    clearedRoomIdentifiers,
  );
  const reachableStepCountsQuery = new ReachableSpaceStepCounts(rules);
  return reachableStepCountsQuery.call(
    fromSpaceIdentifier,
    SPACES_A_HERO_MAY_MOVE,
  );
}

export function heroMoveReachabilityRules(
  board: Board,
  movingFromSpaceIdentifier: string,
  foundSecretDoors: readonly SecretDoor[] = [],
  occupiedSpaceIdentifiers: readonly string[] = [],
  clearedRoomIdentifiers: readonly string[] = [],
): SpaceReachabilityRules {
  const neighborSpacesQuery = new NeighborSpacesAHeroCanStepTo(board);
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
  const space = findSpace(board, spaceIdentifier);
  if (space === undefined) {
    return false;
  }
  if (
    space.kind === "room" &&
    clearedRoomIdentifiers.includes(spaceIdentifier)
  ) {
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

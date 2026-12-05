import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { listReachableSpaceStepCounts } from "../movement/list-reachable-space-identifiers.ts";
import { heroMoveReachabilityRules } from "../movement/list-spaces-a-hero-can-move-to.ts";

export function nearestEmptyCorridorIdentifier(
  board: Board,
  fromSpaceIdentifier: string,
  foundSecretDoors: readonly SecretDoor[],
  occupiedSpaceIdentifiers: readonly string[],
  clearedRoomIdentifiers: readonly string[],
): string | undefined {
  const rules = heroMoveReachabilityRules(
    board,
    fromSpaceIdentifier,
    foundSecretDoors,
    occupiedSpaceIdentifiers,
    clearedRoomIdentifiers,
  );
  const stepCounts = listReachableSpaceStepCounts(
    fromSpaceIdentifier,
    board.spaces.length,
    rules,
  );
  let chosenIdentifier: string | undefined;
  let chosenSteps = 0;

  for (const [spaceIdentifier, steps] of stepCounts) {
    const space = findSpace(board, spaceIdentifier);
    if (space === undefined || space.kind !== "corridor") {
      continue;
    }
    if (chosenIdentifier === undefined || steps < chosenSteps) {
      chosenIdentifier = spaceIdentifier;
      chosenSteps = steps;
      continue;
    }
    if (steps === chosenSteps && spaceIdentifier < chosenIdentifier) {
      chosenIdentifier = spaceIdentifier;
    }
  }

  return chosenIdentifier;
}

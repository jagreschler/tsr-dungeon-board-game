import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { ReachableSpaceStepCounts } from "./reachable-space-step-counts.ts";
import { heroMoveReachabilityRules } from "./list-spaces-a-hero-can-move-to.ts";

export class NearestEmptyCorridor {
  private readonly board: Board;

  constructor(board: Board) {
    this.board = board;
  }

  call(
    fromSpaceIdentifier: string,
    foundSecretDoors: readonly SecretDoor[],
    occupiedSpaceIdentifiers: readonly string[],
    clearedRoomIdentifiers: readonly string[],
  ): string | undefined {
    const rules = heroMoveReachabilityRules(
      this.board,
      fromSpaceIdentifier,
      foundSecretDoors,
      occupiedSpaceIdentifiers,
      clearedRoomIdentifiers,
    );
    const reachableStepCountsQuery = new ReachableSpaceStepCounts(rules);
    const stepCounts = reachableStepCountsQuery.call(
      fromSpaceIdentifier,
      this.board.spaces.length,
    );
    let chosenIdentifier: string | undefined;
    let chosenSteps = 0;

    for (const [spaceIdentifier, steps] of stepCounts) {
      const space = findSpace(this.board, spaceIdentifier);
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
}

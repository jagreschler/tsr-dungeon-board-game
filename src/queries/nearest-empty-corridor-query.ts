import type { Board } from "../models/board.ts";
import { SpaceQuery } from "./space-query.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { ReachableSpacesQuery } from "./reachable-spaces-query.ts";
import { heroMoveReachabilityRules } from "./spaces-a-hero-can-move-to-query.ts";

export class NearestEmptyCorridorQuery {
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
    const reachableSpacesQuery = new ReachableSpacesQuery(rules);
    const stepCounts = reachableSpacesQuery.call(
      fromSpaceIdentifier,
      this.board.spaces.length,
    );
    let chosenIdentifier: string | undefined;
    let chosenSteps = 0;

    for (const [spaceIdentifier, steps] of stepCounts) {
      const spaceQuery = new SpaceQuery(this.board);
      const space = spaceQuery.call(spaceIdentifier);
      if (space === undefined) {
        continue;
      }
      if (space.kind !== "corridor") {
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

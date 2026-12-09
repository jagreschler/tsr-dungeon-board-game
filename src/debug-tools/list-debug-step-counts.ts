import type { Board } from "../board/board.ts";
import type { DungeonSession } from "../dungeon-session.ts";
import { listStepCounts } from "../queries/list-spaces-a-hero-can-move-to.ts";
import { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";

export function listDebugStepCounts(
  session: DungeonSession,
  board: Board,
): Map<string, number> {
  const heroTurnState = session.heroTurnState();
  if (heroTurnState.turnHasEnded === true) {
    return new Map();
  }

  const clearedRooms = session.clearedRooms;
  const gameContext = session.gameContext;
  const doors = SecretDoorDiscoveries.open(
    heroTurnState.playerIdentifier,
    gameContext,
  );
  const stepCounts = listStepCounts(
    board,
    heroTurnState.piece.spaceIdentifier,
    doors.usable(),
    [],
    clearedRooms.spaceIdentifiers(),
  );
  return stepCounts;
}

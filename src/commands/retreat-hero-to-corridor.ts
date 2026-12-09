import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { FindPieceLocation } from "../queries/find-piece-location.ts";
import { nearestEmptyCorridorIdentifier } from "../queries/nearest-empty-corridor.ts";
import { ChangePieceLocation } from "./change-piece-location.ts";

export class RetreatHeroToCorridor {
  private readonly findPieceLocationQuery: FindPieceLocation;
  private readonly changePieceLocationCommand: ChangePieceLocation;

  constructor(private readonly gameContext: GameContext) {
    this.findPieceLocationQuery = new FindPieceLocation(gameContext);
    this.changePieceLocationCommand = new ChangePieceLocation(gameContext);
  }

  execute(
    roomIdentifier: string,
    pieceIdentifier: string,
    usableSecretDoors: () => readonly SecretDoor[],
    events: EventTarget,
  ): void {
    const spaceIdentifier = this.findPieceLocationQuery.execute(pieceIdentifier);
    const occupied = standingSpace(spaceIdentifier);
    const doors = usableSecretDoors();
    const clearedRooms = this.gameContext.clearedRooms.spaceIdentifiers();
    const destination = nearestEmptyCorridorIdentifier(
      this.gameContext.board,
      roomIdentifier,
      doors,
      occupied,
      clearedRooms,
    );
    if (destination === undefined) {
      return;
    }
    this.changePieceLocationCommand.execute(
      pieceIdentifier,
      destination,
      events,
      "monsterAttack",
    );
  }
}

function standingSpace(spaceIdentifier: string | undefined): string[] {
  if (spaceIdentifier === undefined) {
    const empty: string[] = [];
    return empty;
  }
  const occupied = [spaceIdentifier];
  return occupied;
}

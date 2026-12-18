import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { PieceLocationQuery } from "../queries/piece-location-query.ts";
import { NearestEmptyCorridorQuery } from "../queries/nearest-empty-corridor-query.ts";
import { ChangePieceLocation } from "./change-piece-location.ts";

export class RetreatHeroToCorridor {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(
    roomIdentifier: string,
    pieceIdentifier: string,
    usableSecretDoors: () => readonly SecretDoor[],
    events: EventTarget,
  ): void {
    const pieceLocationQuery = this.pieceLocationQuery();
    const spaceIdentifier = pieceLocationQuery.call(pieceIdentifier);
    const occupied = standingSpace(spaceIdentifier);
    const doors = usableSecretDoors();
    const clearedRooms = this.gameContext.clearedRooms.spaceIdentifiers();
    const nearestEmptyCorridorQuery = this.nearestEmptyCorridorQuery();
    const destination = nearestEmptyCorridorQuery.call(
      roomIdentifier,
      doors,
      occupied,
      clearedRooms,
    );
    if (destination === undefined) {
      return;
    }
    const changePieceLocationCommand = this.changePieceLocationCommand();
    changePieceLocationCommand.call(
      pieceIdentifier,
      destination,
      events,
      "monsterAttack",
    );
  }

  private pieceLocationQuery(): PieceLocationQuery {
    return new PieceLocationQuery(this.gameContext);
  }

  private nearestEmptyCorridorQuery(): NearestEmptyCorridorQuery {
    const board = this.gameContext.board;
    return new NearestEmptyCorridorQuery(board);
  }

  private changePieceLocationCommand(): ChangePieceLocation {
    return new ChangePieceLocation(this.gameContext);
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

import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { FindPieceLocation } from "../queries/find-piece-location.ts";
import { NearestEmptyCorridor } from "../queries/nearest-empty-corridor.ts";
import { ChangePieceLocation } from "./change-piece-location.ts";

export class RetreatHeroToCorridor {
  private readonly gameContext: GameContext;
  private findPieceLocationQueryCache: FindPieceLocation | undefined;
  private changePieceLocationCommandCache: ChangePieceLocation | undefined;
  private nearestEmptyCorridorQueryCache: NearestEmptyCorridor | undefined;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(
    roomIdentifier: string,
    pieceIdentifier: string,
    usableSecretDoors: () => readonly SecretDoor[],
    events: EventTarget,
  ): void {
    const findPieceLocationQuery = this.findPieceLocationQuery();
    const spaceIdentifier = findPieceLocationQuery.call(pieceIdentifier);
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

  private findPieceLocationQuery(): FindPieceLocation {
    if (this.findPieceLocationQueryCache === undefined) {
      this.findPieceLocationQueryCache = new FindPieceLocation(
        this.gameContext,
      );
    }
    return this.findPieceLocationQueryCache;
  }

  private nearestEmptyCorridorQuery(): NearestEmptyCorridor {
    if (this.nearestEmptyCorridorQueryCache === undefined) {
      const board = this.gameContext.board;
      this.nearestEmptyCorridorQueryCache = new NearestEmptyCorridor(board);
    }
    return this.nearestEmptyCorridorQueryCache;
  }

  private changePieceLocationCommand(): ChangePieceLocation {
    if (this.changePieceLocationCommandCache === undefined) {
      this.changePieceLocationCommandCache = new ChangePieceLocation(
        this.gameContext,
      );
    }
    return this.changePieceLocationCommandCache;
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

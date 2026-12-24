import type { GameContext } from "../contexts/game-context.ts";
import { SpaceQuery } from "../queries/space-query.ts";
import { OccupiedLevel1RoomQuery } from "../queries/occupied-level-1-room-query.ts";
import { ChangePieceLocation } from "./change-piece-location.ts";
import type { HeroMovedCause } from "../events/hero-moved.ts";
import { RoomEntered } from "../events/room-entered.ts";
import { placePieceOnSpace } from "../factories/piece-factory.ts";
import type { Piece } from "../models/piece.ts";

export class MoveHeroTo {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(move: {
    piece: Piece;
    spaceIdentifier: string;
    cause: HeroMovedCause;
    storePiece: (piece: Piece) => void;
  }): void {
    const piece = placePieceOnSpace(move.piece, move.spaceIdentifier);
    move.storePiece(piece);
    const changePieceLocationCommand = new ChangePieceLocation(
      this.gameContext,
    );
    changePieceLocationCommand.call(
      piece.identifier,
      piece.spaceIdentifier,
      move.cause,
    );
    this.publishMonsterRoom(move.spaceIdentifier);
  }

  private publishMonsterRoom(spaceIdentifier: string): void {
    const board = this.gameContext.board;
    const clearedRooms = this.gameContext.clearedRooms;
    const eventBus = this.gameContext.eventBus;
    const spaceQuery = new SpaceQuery(board);
    const space = spaceQuery.call(spaceIdentifier);
    const occupiedLevel1RoomQuery = new OccupiedLevel1RoomQuery();
    if (occupiedLevel1RoomQuery.call(space) === false) {
      return;
    }
    if (clearedRooms.has(spaceIdentifier) === true) {
      return;
    }
    const roomEntered = new RoomEntered("monster", spaceIdentifier);
    eventBus.publish(roomEntered);
  }
}

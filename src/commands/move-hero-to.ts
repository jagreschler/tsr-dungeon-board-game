import type { Board } from "../models/board.ts";
import { SpaceQuery } from "../queries/space-query.ts";
import { OccupiedLevel1RoomQuery } from "../queries/occupied-level-1-room-query.ts";
import type { ChangePieceLocation } from "../commands/change-piece-location.ts";
import type { EventBus } from "../events/event-bus.ts";
import type { HeroMovedCause } from "../events/hero-moved.ts";
import { RoomEntered } from "../events/room-entered.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import { placePieceOnSpace, type Piece } from "../models/piece.ts";

export function moveHeroTo(input: {
  board: Board;
  piece: Piece;
  clearedRooms: ClearedRooms;
  eventBus: EventBus;
  spaceIdentifier: string;
  cause: HeroMovedCause;
  changePieceLocationCommand: ChangePieceLocation;
  storePiece: (piece: Piece) => void;
}): void {
  const piece = placePieceOnSpace(input.piece, input.spaceIdentifier);
  input.storePiece(piece);
  input.changePieceLocationCommand.call(
    piece.identifier,
    piece.spaceIdentifier,
    input.cause,
  );
  publishMonsterRoom(input);
}

function publishMonsterRoom(input: {
  board: Board;
  clearedRooms: ClearedRooms;
  eventBus: EventBus;
  spaceIdentifier: string;
}): void {
  const spaceQuery = new SpaceQuery(input.board);
  const space = spaceQuery.call(input.spaceIdentifier);
  const occupiedLevel1RoomQuery = new OccupiedLevel1RoomQuery();
  if (occupiedLevel1RoomQuery.call(space) === false) {
    return;
  }
  if (input.clearedRooms.has(input.spaceIdentifier) === true) {
    return;
  }
  const eventBus = input.eventBus;
  const roomEntered = new RoomEntered("monster", input.spaceIdentifier);
  eventBus.publish(roomEntered);
}

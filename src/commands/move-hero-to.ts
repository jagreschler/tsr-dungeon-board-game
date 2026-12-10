import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import { isOccupiedLevel1Room } from "../board/is-occupied-level-1-room.ts";
import type { ChangePieceLocation } from "../commands/change-piece-location.ts";
import type { HeroMovedCause } from "../events/hero-moved.ts";
import { RoomEntered } from "../events/room-entered.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import { placePieceOnSpace, type Piece } from "../models/piece.ts";

export function moveHeroTo(input: {
  board: Board;
  piece: Piece;
  clearedRooms: ClearedRooms;
  events: EventTarget;
  spaceIdentifier: string;
  cause: HeroMovedCause;
  changePieceLocationCommand: ChangePieceLocation;
  storePiece: (piece: Piece) => void;
}): void {
  const piece = placePieceOnSpace(input.piece, input.spaceIdentifier);
  input.storePiece(piece);
  input.changePieceLocationCommand.execute(
    piece.identifier,
    piece.spaceIdentifier,
    input.events,
    input.cause,
  );
  publishMonsterRoom(input);
}

function publishMonsterRoom(input: {
  board: Board;
  clearedRooms: ClearedRooms;
  events: EventTarget;
  spaceIdentifier: string;
}): void {
  const space = findSpace(input.board, input.spaceIdentifier);
  if (isOccupiedLevel1Room(space) === false) {
    return;
  }
  if (input.clearedRooms.has(input.spaceIdentifier) === true) {
    return;
  }
  input.events.dispatchEvent(
    new RoomEntered("monster", input.spaceIdentifier),
  );
}

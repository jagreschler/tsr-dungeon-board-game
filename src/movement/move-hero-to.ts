import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import { isOccupiedLevel1Room } from "../board/is-occupied-level-1-room.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import { PlayChanged } from "../events/play-changed.ts";
import { RoomEntered } from "../events/room-entered.ts";
import { type SpaceLeftCause, SpaceLeft } from "../events/space-left.ts";
import { placePieceOnSpace, type Piece } from "../pieces/piece.ts";
import {
  writeBoardPositionToStore,
  type BoardPositionStore,
} from "../repositories/board-position-repository.ts";
import type { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { unfoundSecretDoorsBeside } from "../secret-doors/secret-door-search.ts";
import type { Turn } from "../turns/turn.ts";

export function moveHeroTo(input: {
  board: Board;
  piece: Piece;
  secretDoors: SecretDoorDiscoveries;
  clearedRooms: ClearedRooms;
  turn: Turn;
  events: EventTarget;
  spaceIdentifier: string;
  cause: SpaceLeftCause;
  boardPositionStore: BoardPositionStore;
  storePiece: (piece: Piece) => void;
}): void {
  const previousSpaceIdentifier = input.piece.spaceIdentifier;
  const piece = placePieceOnSpace(input.piece, input.spaceIdentifier);
  input.storePiece(piece);
  writeBoardPositionToStore(
    input.boardPositionStore,
    piece.identifier,
    piece.spaceIdentifier,
  );
  input.events.dispatchEvent(
    new SpaceLeft(previousSpaceIdentifier, input.cause),
  );
  const beside = unfoundSecretDoorsBeside(
    input.board,
    input.secretDoors,
    input.spaceIdentifier,
  );
  if (beside.length > 0) {
    input.turn.end();
  }
  input.events.dispatchEvent(new PlayChanged());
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

import type { Board } from "../board/board.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import { listMoveStepCounts } from "./list-spaces-a-hero-can-move-to.ts";
import type { SecretDoor } from "./list-neighbor-spaces-a-hero-can-step-to.ts";
import type { Piece } from "../pieces/piece.ts";
import type { PlayerSecretDoorRecord } from "../secret-doors/player-secret-door-record.ts";
import { unfoundSecretDoorsBeside } from "../secret-doors/secret-door-search.ts";

export type Play = {
  piece: Piece;
  stepCounts: ReadonlyMap<string, number>;
  playerIdentifier: string;
  secretDoorsToSearch: readonly SecretDoor[];
  foundSecretDoors: readonly SecretDoor[];
  turnHasEnded: boolean;
};

export function currentPlay(input: {
  board: Board;
  piece: Piece;
  secretDoors: PlayerSecretDoorRecord;
  clearedRooms: ClearedRooms;
  turnHasEnded: boolean;
}): Play {
  const stepCounts = input.turnHasEnded
    ? new Map<string, number>()
    : listMoveStepCounts(
        input.board,
        input.piece.spaceIdentifier,
        input.secretDoors.usable(),
        [],
        input.clearedRooms.spaceIdentifiers(),
      );
  return {
    piece: input.piece,
    stepCounts,
    playerIdentifier: input.piece.identifier,
    secretDoorsToSearch: unfoundSecretDoorsBeside(
      input.board,
      input.secretDoors,
      input.piece.spaceIdentifier,
    ),
    foundSecretDoors: input.secretDoors.known(),
    turnHasEnded: input.turnHasEnded,
  };
}

import type { Board } from "../board/board.ts";
import { startSpaceIdentifier } from "../board/start-space-identifier.ts";
import type { PlayerSecretDoorRecord } from "../secret-doors/player-secret-door-record.ts";
import type { ClearedRooms } from "../models/cleared-rooms.ts";
import { nearestEmptyCorridorIdentifier } from "./nearest-empty-corridor.ts";

export class SafeSpaceFinder {
  constructor(
    private readonly board: Board,
    private readonly secretDoors: PlayerSecretDoorRecord,
    private readonly clearedRooms: ClearedRooms,
    private readonly heroSpaceIdentifier: () => string,
  ) {}

  findStart(): string | undefined {
    return startSpaceIdentifier(this.board);
  }

  findNearestEmptyCorridor(roomIdentifier: string): string | undefined {
    const occupied = [this.heroSpaceIdentifier()];
    return nearestEmptyCorridorIdentifier(
      this.board,
      roomIdentifier,
      this.secretDoors.usable(),
      occupied,
      this.clearedRooms.spaceIdentifiers(),
    );
  }
}

import type { GameContext } from "../contexts/game-context.ts";
import { RoomCleared } from "../events/room-cleared.ts";

export class MarkRoomCleared {
  constructor(private readonly gameContext: GameContext) {}

  execute(spaceIdentifier: string): void {
    const clearedRooms = this.gameContext.clearedRooms;
    if (clearedRooms.has(spaceIdentifier) === true) {
      return;
    }
    clearedRooms.markCleared(spaceIdentifier);
    const eventBus = this.gameContext.eventBus;
    const cleared = new RoomCleared(spaceIdentifier);
    eventBus.publish(cleared);
  }
}

import { MarkRoomCleared } from "../commands/mark-room-cleared.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class MarkRoomClearedListener {
  private readonly gameContext: GameContext;
  private readonly markRoomClearedCommand: MarkRoomCleared;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
    this.markRoomClearedCommand = new MarkRoomCleared(gameContext);
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      this.markRoomClearedCommand.call(event.spaceIdentifier);
    });
  }
}

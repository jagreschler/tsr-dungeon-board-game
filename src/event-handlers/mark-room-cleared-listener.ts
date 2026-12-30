import { MarkRoomCleared } from "../commands/mark-room-cleared.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { HeroCaged } from "../events/hero-caged.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class MarkRoomClearedListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      const markRoomClearedCommand = new MarkRoomCleared(this.gameContext);
      markRoomClearedCommand.call(event.spaceIdentifier);
    });
  }

  listenForHeroCaged(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroCaged, (event) => {
      const markRoomClearedCommand = new MarkRoomCleared(this.gameContext);
      markRoomClearedCommand.call(event.spaceIdentifier);
    });
  }
}

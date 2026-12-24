import { ReclaimDroppedTreasure } from "../commands/reclaim-dropped-treasure.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class ReclaimDroppedTreasureListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      const reclaimDroppedTreasureCommand = new ReclaimDroppedTreasure(
        this.gameContext,
      );
      reclaimDroppedTreasureCommand.call(event.spaceIdentifier);
    });
  }
}

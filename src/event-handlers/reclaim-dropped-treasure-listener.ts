import { ReclaimDroppedTreasure } from "../commands/reclaim-dropped-treasure.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class ReclaimDroppedTreasureListener {
  private readonly gameContext: GameContext;
  private readonly reclaimDroppedTreasureCommand: ReclaimDroppedTreasure;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
    this.reclaimDroppedTreasureCommand = new ReclaimDroppedTreasure(
      gameContext,
    );
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      this.reclaimDroppedTreasureCommand.call(event.spaceIdentifier);
    });
  }
}

import { DiscoverNewTreasure } from "../commands/discover-new-treasure.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class DiscoverNewTreasureListener {
  private readonly gameContext: GameContext;
  private readonly discoverNewTreasureCommand: DiscoverNewTreasure;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
    this.discoverNewTreasureCommand = new DiscoverNewTreasure(gameContext);
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      this.discoverNewTreasureCommand.call(event.spaceIdentifier);
    });
  }
}

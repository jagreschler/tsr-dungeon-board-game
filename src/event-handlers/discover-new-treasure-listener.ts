import { DiscoverNewTreasure } from "../commands/discover-new-treasure.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class DiscoverNewTreasureListener {
  private readonly discoverNewTreasureCommand: DiscoverNewTreasure;

  constructor(private readonly gameContext: GameContext) {
    this.discoverNewTreasureCommand = new DiscoverNewTreasure(gameContext);
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      this.discoverNewTreasureCommand.execute(event.spaceIdentifier);
    });
  }
}

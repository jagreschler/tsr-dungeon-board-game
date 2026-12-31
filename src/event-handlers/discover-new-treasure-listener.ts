import { DiscoverNewTreasure } from "../commands/discover-new-treasure.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { HeroReleasedFromCage } from "../events/hero-released-from-cage.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class DiscoverNewTreasureListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForMonsterKilled(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, (event) => {
      const discoverNewTreasureCommand = new DiscoverNewTreasure(
        this.gameContext,
      );
      discoverNewTreasureCommand.call(event.spaceIdentifier);
    });
  }

  listenForHeroReleasedFromCage(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroReleasedFromCage, (event) => {
      const discoverNewTreasureCommand = new DiscoverNewTreasure(
        this.gameContext,
      );
      discoverNewTreasureCommand.call(event.spaceIdentifier);
    });
  }
}

import { CageHero } from "../commands/cage-hero.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroCaged } from "../events/hero-caged.ts";
import { listen } from "../events/listen.ts";

export class CageHeroListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForHeroCaged(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroCaged, (event) => {
      const cageHeroCommand = new CageHero(this.gameContext);
      cageHeroCommand.call(event.spaceIdentifier);
    });
  }
}

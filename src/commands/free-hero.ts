import type { GameContext } from "../contexts/game-context.ts";
import { HeroFreed } from "../events/hero-freed.ts";

export class FreeHero {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const player = this.gameContext.player;
    const spaceIdentifier = player.cagedInSpaceIdentifier;
    if (spaceIdentifier === undefined) {
      return;
    }

    player.cagedInSpaceIdentifier = undefined;
    const eventBus = this.gameContext.eventBus;
    const freed = new HeroFreed(spaceIdentifier);
    eventBus.publish(freed);
  }
}

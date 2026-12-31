import type { GameContext } from "../contexts/game-context.ts";
import { HeroReleasedFromCage } from "../events/hero-released-from-cage.ts";

export class ReleaseHeroFromCage {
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
    const releasedFromCage = new HeroReleasedFromCage(spaceIdentifier);
    eventBus.publish(releasedFromCage);
  }
}

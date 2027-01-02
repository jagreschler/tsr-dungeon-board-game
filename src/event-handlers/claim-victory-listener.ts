import { ClaimVictory } from "../commands/claim-victory.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { listen } from "../events/listen.ts";

export class ClaimVictoryListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForHeroMoved(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroMoved, (event) => {
      const claimVictoryCommand = new ClaimVictory(this.gameContext);
      claimVictoryCommand.call(event.pieceIdentifier);
    });
  }
}

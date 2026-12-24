import { SkipNextTurn } from "../commands/skip-next-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { listen } from "../events/listen.ts";

export class SkippedTurnListener {
  private readonly gameContext: GameContext;
  private readonly skipNextTurnCommand: SkipNextTurn;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
    this.skipNextTurnCommand = new SkipNextTurn(gameContext);
  }

  listenForHeroLightlyWounded(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroLightlyWounded, () => {
      this.skipNextTurnCommand.call();
    });
  }
}

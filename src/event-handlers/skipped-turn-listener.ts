import { SkipNextTurn } from "../commands/skip-next-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroCaged } from "../events/hero-caged.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { listen } from "../events/listen.ts";

export class SkippedTurnListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForHeroLightlyWounded(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroLightlyWounded, () => {
      const skipNextTurnCommand = new SkipNextTurn(this.gameContext);
      skipNextTurnCommand.call(1);
    });
  }

  listenForHeroCaged(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroCaged, (event) => {
      const skipNextTurnCommand = new SkipNextTurn(this.gameContext);
      skipNextTurnCommand.call(event.turnsToSkip);
    });
  }
}

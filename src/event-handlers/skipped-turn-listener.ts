import { SkipNextTurn } from "../commands/skip-next-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { listen } from "../events/listen.ts";

export class SkippedTurnListener {
  private readonly skipNextTurnCommand: SkipNextTurn;

  constructor(private readonly gameContext: GameContext) {
    this.skipNextTurnCommand = new SkipNextTurn(gameContext);
  }

  listenForHeroLightlyWounded(): void {
    const events = this.gameContext.events;
    listen(events, HeroLightlyWounded, () => {
      this.skipNextTurnCommand.execute();
    });
  }
}

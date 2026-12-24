import { SaveHeroTreasure } from "../commands/save-hero-treasure.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { TreasureDropped } from "../events/treasure-dropped.ts";
import { TreasureFound } from "../events/treasure-found.ts";
import { TreasureReclaimed } from "../events/treasure-reclaimed.ts";

export class SaveHeroTreasureListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForTreasureEvents(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, TreasureFound, () => {
      const saveHeroTreasureCommand = new SaveHeroTreasure(this.gameContext);
      saveHeroTreasureCommand.call();
    });
    listen(eventBus, TreasureDropped, () => {
      const saveHeroTreasureCommand = new SaveHeroTreasure(this.gameContext);
      saveHeroTreasureCommand.call();
    });
    listen(eventBus, TreasureReclaimed, () => {
      const saveHeroTreasureCommand = new SaveHeroTreasure(this.gameContext);
      saveHeroTreasureCommand.call();
    });
  }
}

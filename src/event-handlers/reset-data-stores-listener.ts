import { ResetDataStores } from "../commands/reset-data-stores.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { NewGameStarted } from "../events/new-game-started.ts";

export class ResetDataStoresListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForNewGameStarted(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, NewGameStarted, () => {
      this.runResetCommand();
    });
  }

  private runResetCommand(): void {
    const resetDataStoresCommand = new ResetDataStores(this.gameContext);
    resetDataStoresCommand.call();
  }
}

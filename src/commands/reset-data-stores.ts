import type { GameContext } from "../contexts/game-context.ts";
import { DataStoresReset } from "../events/data-stores-reset.ts";
import { eraseSavedGame } from "../repositories/saved-game-repository.ts";

export class ResetDataStores {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const savedGameStore = this.gameContext.savedGameStore;
    eraseSavedGame(savedGameStore);
    const eventBus = this.gameContext.eventBus;
    const reset = new DataStoresReset();
    eventBus.publish(reset);
  }
}

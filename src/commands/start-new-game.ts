import type { GameContext } from "../contexts/game-context.ts";
import { NewGameStarted } from "../events/new-game-started.ts";

export class StartNewGame {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const eventBus = this.gameContext.eventBus;
    const started = new NewGameStarted();
    eventBus.publish(started);
  }
}

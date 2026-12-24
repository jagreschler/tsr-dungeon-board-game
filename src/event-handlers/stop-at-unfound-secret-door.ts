import { StopAtSecretDoor } from "../commands/stop-at-secret-door.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { listen } from "../events/listen.ts";

export class StopAtUnfoundSecretDoor {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForHeroMoved(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroMoved, (event) => {
      const stopAtSecretDoorCommand = new StopAtSecretDoor(this.gameContext);
      stopAtSecretDoorCommand.call(
        event.pieceIdentifier,
        event.spaceIdentifier,
        event.cause,
      );
    });
  }
}

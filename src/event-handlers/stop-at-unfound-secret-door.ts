import { StopAtSecretDoor } from "../commands/stop-at-secret-door.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { listen } from "../events/listen.ts";

export class StopAtUnfoundSecretDoor {
  private readonly gameContext: GameContext;
  private readonly stopAtSecretDoorCommand: StopAtSecretDoor;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
    this.stopAtSecretDoorCommand = new StopAtSecretDoor(gameContext);
  }

  listenForHeroMoved(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroMoved, (event) => {
      this.stopAtSecretDoorCommand.call(
        event.pieceIdentifier,
        event.spaceIdentifier,
        event.cause,
      );
    });
  }
}

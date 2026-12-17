import { StopAtSecretDoor } from "../commands/stop-at-secret-door.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroMoved } from "../events/hero-moved.ts";
import { listen } from "../events/listen.ts";

export class StopAtUnfoundSecretDoor {
  private readonly stopAtSecretDoorCommand: StopAtSecretDoor;

  constructor(gameContext: GameContext) {
    this.stopAtSecretDoorCommand = new StopAtSecretDoor(gameContext);
  }

  listenForHeroMoved(events: EventTarget): void {
    listen(events, HeroMoved, (event) => {
      this.stopAtSecretDoorCommand.call(
        event.pieceIdentifier,
        event.spaceIdentifier,
        event.cause,
      );
    });
  }
}

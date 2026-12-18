import { RetreatHeroToCorridor } from "../commands/retreat-hero-to-corridor.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { EventBus } from "../events/event-bus.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { listen } from "../events/listen.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export class RetreatHeroToCorridorListener {
  private readonly retreatHeroToCorridorCommand: RetreatHeroToCorridor;

  constructor(gameContext: GameContext) {
    this.retreatHeroToCorridorCommand = new RetreatHeroToCorridor(gameContext);
  }

  listenForHeroLightlyWounded(
    eventBus: EventBus,
    events: EventTarget,
    pieceIdentifier: string,
    usableSecretDoors: () => readonly SecretDoor[],
  ): void {
    listen(eventBus, HeroLightlyWounded, (event) => {
      this.retreatHeroToCorridorCommand.call(
        event.spaceIdentifier,
        pieceIdentifier,
        usableSecretDoors,
        events,
      );
    });
  }
}

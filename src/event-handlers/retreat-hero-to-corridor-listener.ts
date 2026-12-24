import { RetreatHeroToCorridor } from "../commands/retreat-hero-to-corridor.ts";
import type { GameContext } from "../contexts/game-context.ts";
import type { EventBus } from "../events/event-bus.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { listen } from "../events/listen.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export class RetreatHeroToCorridorListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForHeroLightlyWounded(
    eventBus: EventBus,
    pieceIdentifier: string,
    usableSecretDoors: () => readonly SecretDoor[],
  ): void {
    listen(eventBus, HeroLightlyWounded, (event) => {
      const retreatHeroToCorridorCommand = new RetreatHeroToCorridor(
        this.gameContext,
      );
      retreatHeroToCorridorCommand.call(
        event.spaceIdentifier,
        pieceIdentifier,
        usableSecretDoors,
      );
    });
  }
}

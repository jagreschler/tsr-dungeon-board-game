import { RetreatHeroToCorridor } from "../commands/retreat-hero-to-corridor.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { listen } from "../events/listen.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

export class RetreatHeroToCorridorListener {
  private readonly retreatHeroToCorridorCommand: RetreatHeroToCorridor;

  constructor(gameContext: GameContext) {
    this.retreatHeroToCorridorCommand = new RetreatHeroToCorridor(gameContext);
  }

  listenForHeroLightlyWounded(
    events: EventTarget,
    moveHero: (spaceIdentifier: string) => void,
    heroSpaceIdentifier: () => string,
    usableSecretDoors: () => readonly SecretDoor[],
  ): void {
    listen(events, HeroLightlyWounded, (event) => {
      this.retreatHeroToCorridorCommand.execute(
        event.spaceIdentifier,
        moveHero,
        heroSpaceIdentifier,
        usableSecretDoors,
      );
    });
  }
}

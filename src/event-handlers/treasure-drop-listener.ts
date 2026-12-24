import {
  TreasureDrop,
  type CardsDropped,
} from "../commands/treasure-drop.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { HeroStunned } from "../events/hero-stunned.ts";

export class TreasureDropListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForHeroHarmEvents(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroKilled, (event) => {
      this.dropTreasure("all", event.spaceIdentifier);
    });
    listen(eventBus, HeroSeriouslyWounded, (event) => {
      this.dropTreasure("half", event.spaceIdentifier);
    });
    listen(eventBus, HeroLightlyWounded, (event) => {
      this.dropTreasure("one", event.spaceIdentifier);
    });
    listen(eventBus, HeroStunned, (event) => {
      this.dropTreasure("one", event.spaceIdentifier);
    });
  }

  private dropTreasure(
    cardsDropped: CardsDropped,
    spaceIdentifier: string,
  ): void {
    const heroTreasure = this.gameContext.heroTreasure;
    const droppedTreasure = this.gameContext.droppedTreasure;
    const eventBus = this.gameContext.eventBus;
    const treasureDropCommand = new TreasureDrop(
      heroTreasure,
      droppedTreasure,
      eventBus,
    );
    treasureDropCommand.apply(cardsDropped, spaceIdentifier);
  }
}

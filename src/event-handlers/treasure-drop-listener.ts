import type { TreasureDrop } from "../commands/treasure-drop.ts";
import type { EventBus } from "../events/event-bus.ts";
import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { HeroStunned } from "../events/hero-stunned.ts";

export class TreasureDropListener {
  private readonly treasureDrop: TreasureDrop;
  private readonly eventBus: EventBus;

  constructor(treasureDrop: TreasureDrop, eventBus: EventBus) {
    this.treasureDrop = treasureDrop;
    this.eventBus = eventBus;
  }

  listenForHeroHarmEvents(): void {
    listen(this.eventBus, HeroKilled, (event) => {
      this.dropAll(event.spaceIdentifier);
    });
    listen(this.eventBus, HeroSeriouslyWounded, (event) => {
      this.dropHalf(event.spaceIdentifier);
    });
    listen(this.eventBus, HeroLightlyWounded, (event) => {
      this.dropOne(event.spaceIdentifier);
    });
    listen(this.eventBus, HeroStunned, (event) => {
      this.dropOne(event.spaceIdentifier);
    });
  }

  private dropAll(spaceIdentifier: string): void {
    this.treasureDrop.apply("all", spaceIdentifier);
  }

  private dropHalf(spaceIdentifier: string): void {
    this.treasureDrop.apply("half", spaceIdentifier);
  }

  private dropOne(spaceIdentifier: string): void {
    this.treasureDrop.apply("one", spaceIdentifier);
  }
}

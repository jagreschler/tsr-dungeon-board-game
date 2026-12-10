import type { TreasureDrop } from "../commands/treasure-drop.ts";
import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { HeroStunned } from "../events/hero-stunned.ts";

export class TreasureDropListener {
  constructor(
    private readonly treasureDrop: TreasureDrop,
    private readonly events: EventTarget,
  ) {}

  listenForHeroHarmEvents(): void {
    listen(this.events, HeroKilled, (event) => {
      this.dropAll(event.spaceIdentifier);
    });
    listen(this.events, HeroSeriouslyWounded, (event) => {
      this.dropHalf(event.spaceIdentifier);
    });
    listen(this.events, HeroLightlyWounded, (event) => {
      this.dropOne(event.spaceIdentifier);
    });
    listen(this.events, HeroStunned, (event) => {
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

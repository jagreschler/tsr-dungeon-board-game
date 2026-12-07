import type { SafeSpaceFinder } from "../combat/safe-space-finder.ts";
import { listen } from "../events/listen.ts";
import { HeroKilled } from "../events/hero-killed.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";

export class HeroRelocationListener {
  constructor(
    private readonly safeSpaceFinder: SafeSpaceFinder,
    private readonly moveHero: (spaceIdentifier: string) => void,
    private readonly events: EventTarget,
  ) {}

  listenForHeroRelocationEvents(): void {
    listen(this.events, HeroKilled, () => {
      this.moveToStart();
    });
    listen(this.events, HeroSeriouslyWounded, () => {
      this.moveToStart();
    });
    listen(this.events, HeroLightlyWounded, (event) => {
      this.moveToCorridor(event.spaceIdentifier);
    });
  }

  private moveToStart(): void {
    const destination = this.safeSpaceFinder.findStart();
    this.moveHeroTo(destination);
  }

  private moveToCorridor(roomIdentifier: string): void {
    const destination = this.safeSpaceFinder.findNearestEmptyCorridor(roomIdentifier);
    this.moveHeroTo(destination);
  }

  private moveHeroTo(destination: string | undefined): void {
    if (destination === undefined) {
      return;
    }
    this.moveHero(destination);
  }
}

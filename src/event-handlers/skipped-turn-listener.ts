import { listen } from "../events/listen.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import type { Turn } from "../models/turn.ts";

export class SkippedTurnListener {
  constructor(
    private readonly turn: Turn,
    private readonly events: EventTarget,
  ) {}

  listenForHeroLightlyWounded(): void {
    listen(this.events, HeroLightlyWounded, () => {
      this.turn.skipNextTurn();
    });
  }
}

import { HeroKilled } from "../events/hero-killed.ts";
import { HeroLightlyWounded } from "../events/hero-lightly-wounded.ts";
import { HeroSeriouslyWounded } from "../events/hero-seriously-wounded.ts";
import { HeroStunned } from "../events/hero-stunned.ts";
import { HeroUnharmed } from "../events/hero-unharmed.ts";

type HeroAttackedEventClass = new (
  monsterName: string,
  spaceIdentifier: string,
  heroTotal: number,
  total: number,
) => Event;

export class HeroAttackedEventFactory {
  eventClassForResult(total: number): HeroAttackedEventClass {
    if (total <= 2) {
      return HeroKilled;
    }
    if (total === 3) {
      return HeroSeriouslyWounded;
    }
    if (total <= 6) {
      return HeroLightlyWounded;
    }
    if (total <= 8) {
      return HeroStunned;
    }
    return HeroUnharmed;
  }

  createEvent(
    monsterName: string,
    spaceIdentifier: string,
    heroTotal: number,
    total: number,
  ): Event {
    const eventClass = this.eventClassForResult(total);
    const heroEvent = new eventClass(
      monsterName,
      spaceIdentifier,
      heroTotal,
      total,
    );
    return heroEvent;
  }
}

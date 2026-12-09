import { HeroAttackedEventFactory } from "../factories/hero-attacked-event-factory.ts";
import type { Die } from "../secret-doors/die.ts";

export class AttackHero {
  private readonly heroAttackedEventFactory = new HeroAttackedEventFactory();

  constructor(private readonly die: Die) {}

  call(strike: {
    monsterName: string;
    spaceIdentifier: string;
    heroTotal: number;
    events: EventTarget;
  }): void {
    const monsterName = strike.monsterName;
    const spaceIdentifier = strike.spaceIdentifier;
    const heroTotal = strike.heroTotal;
    const events = strike.events;
    const firstFace = this.die.roll();
    const secondFace = this.die.roll();
    const total = firstFace + secondFace;
    const heroEvent = this.heroAttackedEventFactory.createEvent(
      monsterName,
      spaceIdentifier,
      heroTotal,
      total,
    );
    events.dispatchEvent(heroEvent);
  }
}

import type { GameContext } from "../contexts/game-context.ts";
import { BattleConcluded } from "../events/battle-concluded.ts";
import { HeroAttackedEventFactory } from "../factories/hero-attacked-event-factory.ts";

export class AttackHero {
  private readonly heroAttackedEventFactory = new HeroAttackedEventFactory();

  constructor(private readonly gameContext: GameContext) {}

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
    const die = this.gameContext.die;
    const firstFace = die.roll();
    const secondFace = die.roll();
    const total = firstFace + secondFace;
    const heroEvent = this.heroAttackedEventFactory.createEvent(
      monsterName,
      spaceIdentifier,
      heroTotal,
      total,
    );
    events.dispatchEvent(heroEvent);
    const eventBus = this.gameContext.eventBus;
    const concluded = new BattleConcluded();
    eventBus.publish(concluded);
  }
}

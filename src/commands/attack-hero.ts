import type { GameContext } from "../contexts/game-context.ts";
import { BattleConcluded } from "../events/battle-concluded.ts";
import { HeroAttackedEventFactory } from "../factories/hero-attacked-event-factory.ts";

export class AttackHero {
  private readonly gameContext: GameContext;
  private readonly heroAttackedEventFactory = new HeroAttackedEventFactory();

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(strike: {
    monsterName: string;
    spaceIdentifier: string;
    heroTotal: number;
  }): void {
    const monsterName = strike.monsterName;
    const spaceIdentifier = strike.spaceIdentifier;
    const heroTotal = strike.heroTotal;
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
    const eventBus = this.gameContext.eventBus;
    eventBus.publish(heroEvent);
    const concluded = new BattleConcluded();
    eventBus.publish(concluded);
  }
}

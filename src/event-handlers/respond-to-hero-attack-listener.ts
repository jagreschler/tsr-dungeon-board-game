import type { AttackHero } from "../combat/attack-hero.ts";
import { HeroAttackFailed } from "../events/hero-attack-failed.ts";
import { listen } from "../events/listen.ts";

export class RespondToHeroAttackListener {
  constructor(
    private readonly attackHeroCommand: AttackHero,
    private readonly fight: EventTarget,
    private readonly events: EventTarget,
  ) {}

  listenForHeroAttackFailed(): void {
    listen(this.fight, HeroAttackFailed, (event) => {
      this.rollStrike(event);
    });
  }

  private rollStrike(event: HeroAttackFailed): void {
    const monsterName = event.monsterName;
    const spaceIdentifier = event.spaceIdentifier;
    const heroTotal = event.total;
    this.attackHeroCommand.call({
      monsterName,
      spaceIdentifier,
      heroTotal,
      events: this.events,
    });
  }
}

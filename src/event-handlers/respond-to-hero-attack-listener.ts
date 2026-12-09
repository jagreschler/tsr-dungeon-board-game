import { AttackHero } from "../commands/attack-hero.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroAttackFailed } from "../events/hero-attack-failed.ts";
import { listen } from "../events/listen.ts";

export class RespondToHeroAttackListener {
  private readonly attackHeroCommand: AttackHero;

  constructor(private readonly gameContext: GameContext) {
    this.attackHeroCommand = new AttackHero(gameContext);
  }

  listenForHeroAttackFailed(sessionEvents: EventTarget): void {
    listen(this.gameContext.eventBus, HeroAttackFailed, (event) => {
      this.rollStrike(event, sessionEvents);
    });
  }

  private rollStrike(
    event: HeroAttackFailed,
    sessionEvents: EventTarget,
  ): void {
    const monsterName = event.monsterName;
    const spaceIdentifier = event.spaceIdentifier;
    const heroTotal = event.total;
    this.attackHeroCommand.call({
      monsterName,
      spaceIdentifier,
      heroTotal,
      events: sessionEvents,
    });
  }
}

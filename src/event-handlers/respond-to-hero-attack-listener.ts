import { AttackHero } from "../commands/attack-hero.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { MonsterSurvived } from "../events/monster-survived.ts";
import { listen } from "../events/listen.ts";

export class RespondToHeroAttackListener {
  private readonly attackHeroCommand: AttackHero;

  constructor(private readonly gameContext: GameContext) {
    this.attackHeroCommand = new AttackHero(gameContext);
  }

  listenForMonsterSurvived(sessionEvents: EventTarget): void {
    listen(this.gameContext.eventBus, MonsterSurvived, (event) => {
      this.rollStrike(event, sessionEvents);
    });
  }

  private rollStrike(
    event: MonsterSurvived,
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

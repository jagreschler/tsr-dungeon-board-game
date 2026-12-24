import { AttackHero } from "../commands/attack-hero.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { MonsterSurvived } from "../events/monster-survived.ts";
import { listen } from "../events/listen.ts";

export class RespondToHeroAttackListener {
  private readonly gameContext: GameContext;
  private readonly attackHeroCommand: AttackHero;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
    this.attackHeroCommand = new AttackHero(gameContext);
  }

  listenForMonsterSurvived(): void {
    listen(this.gameContext.eventBus, MonsterSurvived, (event) => {
      this.rollStrike(event);
    });
  }

  private rollStrike(event: MonsterSurvived): void {
    const monsterName = event.monsterName;
    const spaceIdentifier = event.spaceIdentifier;
    const heroTotal = event.total;
    this.attackHeroCommand.call({
      monsterName,
      spaceIdentifier,
      heroTotal,
    });
  }
}

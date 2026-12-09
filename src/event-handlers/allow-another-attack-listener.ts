import type { HeroAttackMonster } from "../commands/hero-attack-monster.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { listen } from "../events/listen.ts";
import { TurnBegan } from "../events/turn-began.ts";

export class AllowAnotherAttackListener {
  constructor(private readonly gameContext: GameContext) {}

  listenForTurnBegan(heroAttackMonsterCommand: HeroAttackMonster): void {
    const sessionEvents = this.gameContext.events;
    listen(sessionEvents, TurnBegan, () => {
      heroAttackMonsterCommand.allowAnotherAttack();
    });
  }
}

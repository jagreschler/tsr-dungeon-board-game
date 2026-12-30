import { EndTurn } from "../commands/end-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { BattleConcluded } from "../events/battle-concluded.ts";
import { HeroCaged } from "../events/hero-caged.ts";
import { listen } from "../events/listen.ts";

export class EndTurnAfterBattleListener {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  listenForBattleConcluded(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, BattleConcluded, () => {
      const endTurnCommand = new EndTurn(this.gameContext);
      endTurnCommand.call();
    });
  }

  listenForHeroCaged(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, HeroCaged, () => {
      const endTurnCommand = new EndTurn(this.gameContext);
      endTurnCommand.call();
    });
  }
}

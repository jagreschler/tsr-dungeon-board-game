import { EndTurn } from "../commands/end-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { BattleConcluded } from "../events/battle-concluded.ts";
import { listen } from "../events/listen.ts";

export class EndTurnAfterBattleListener {
  private readonly endTurnCommand: EndTurn;

  constructor(private readonly gameContext: GameContext) {
    this.endTurnCommand = new EndTurn(gameContext);
  }

  listenForBattleConcluded(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, BattleConcluded, () => {
      this.endTurnCommand.execute();
    });
  }
}

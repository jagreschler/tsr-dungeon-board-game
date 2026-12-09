import { EndTurn } from "../commands/end-turn.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { HeroAttackFailed } from "../events/hero-attack-failed.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class EndTurnAfterFightListener {
  private readonly endTurnCommand: EndTurn;

  constructor(private readonly gameContext: GameContext) {
    this.endTurnCommand = new EndTurn(gameContext);
  }

  listenForResolvedFight(): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, () => {
      this.endTurnCommand.execute();
    });
    listen(eventBus, HeroAttackFailed, () => {
      this.endTurnCommand.execute();
    });
  }
}

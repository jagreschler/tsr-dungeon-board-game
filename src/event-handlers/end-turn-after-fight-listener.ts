import type { GameContext } from "../contexts/game-context.ts";
import { HeroAttackFailed } from "../events/hero-attack-failed.ts";
import { listen } from "../events/listen.ts";
import { MonsterKilled } from "../events/monster-killed.ts";

export class EndTurnAfterFightListener {
  constructor(private readonly gameContext: GameContext) {}

  listenForResolvedFight(onFightResolved: () => void): void {
    const eventBus = this.gameContext.eventBus;
    listen(eventBus, MonsterKilled, () => {
      onFightResolved();
    });
    listen(eventBus, HeroAttackFailed, () => {
      onFightResolved();
    });
  }
}

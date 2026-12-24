import type { GameContext } from "../contexts/game-context.ts";
import { writeMonsterInPlayToStore } from "../repositories/monster-in-play-repository.ts";

export class SaveMonsterInPlay {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const monsterInPlay = this.gameContext.monsterInPlay;
    const monsterInPlayStore = this.gameContext.monsterInPlayStore;
    writeMonsterInPlayToStore(monsterInPlayStore, monsterInPlay);
  }
}

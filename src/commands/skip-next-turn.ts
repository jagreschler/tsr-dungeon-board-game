import type { GameContext } from "../contexts/game-context.ts";

export class SkipNextTurn {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const player = this.gameContext.player;
    player.turnsToSkip += 1;
  }
}

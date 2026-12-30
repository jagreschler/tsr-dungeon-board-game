import type { GameContext } from "../contexts/game-context.ts";

export class SkipNextTurn {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(turnsToSkip: number): void {
    const player = this.gameContext.player;
    player.turnsToSkip += turnsToSkip;
  }
}

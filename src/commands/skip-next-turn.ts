import type { GameContext } from "../contexts/game-context.ts";

export class SkipNextTurn {
  constructor(private readonly gameContext: GameContext) {}

  call(): void {
    const player = this.gameContext.player;
    player.turnsToSkip += 1;
  }
}

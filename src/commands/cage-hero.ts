import type { GameContext } from "../contexts/game-context.ts";

export class CageHero {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(spaceIdentifier: string): void {
    const player = this.gameContext.player;
    player.cagedInSpaceIdentifier = spaceIdentifier;
  }
}

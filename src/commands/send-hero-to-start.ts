import { startSpaceIdentifier } from "../board/start-space-identifier.ts";
import type { GameContext } from "../contexts/game-context.ts";

export class SendHeroToStart {
  constructor(private readonly gameContext: GameContext) {}

  execute(moveHero: (spaceIdentifier: string) => void): void {
    const board = this.gameContext.board;
    const destination = startSpaceIdentifier(board);
    if (destination === undefined) {
      return;
    }
    moveHero(destination);
  }
}

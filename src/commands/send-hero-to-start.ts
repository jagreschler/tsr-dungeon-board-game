import { startSpaceIdentifier } from "../board/start-space-identifier.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { MoveHero } from "./move-hero.ts";

export class SendHeroToStart {
  private readonly moveHeroCommand: MoveHero;

  constructor(private readonly gameContext: GameContext) {
    this.moveHeroCommand = new MoveHero(gameContext);
  }

  execute(pieceIdentifier: string, events: EventTarget): void {
    const board = this.gameContext.board;
    const destination = startSpaceIdentifier(board);
    if (destination === undefined) {
      return;
    }
    this.moveHeroCommand.execute(pieceIdentifier, destination, events);
  }
}

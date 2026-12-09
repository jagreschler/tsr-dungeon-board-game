import { startSpaceIdentifier } from "../board/start-space-identifier.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { ChangePieceLocation } from "./change-piece-location.ts";

export class SendHeroToStart {
  private readonly changePieceLocationCommand: ChangePieceLocation;

  constructor(private readonly gameContext: GameContext) {
    this.changePieceLocationCommand = new ChangePieceLocation(gameContext);
  }

  execute(pieceIdentifier: string, events: EventTarget): void {
    const board = this.gameContext.board;
    const destination = startSpaceIdentifier(board);
    if (destination === undefined) {
      return;
    }
    this.changePieceLocationCommand.execute(
      pieceIdentifier,
      destination,
      events,
      "monsterAttack",
    );
  }
}

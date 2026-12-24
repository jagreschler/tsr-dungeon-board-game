import { StartSpaceIdentifierQuery } from "../queries/start-space-identifier-query.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { ChangePieceLocation } from "./change-piece-location.ts";

export class SendHeroToStart {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): void {
    const board = this.gameContext.board;
    const startSpaceIdentifierQuery = new StartSpaceIdentifierQuery(board);
    const destination = startSpaceIdentifierQuery.call();
    if (destination === undefined) {
      return;
    }
    const changePieceLocationCommand = new ChangePieceLocation(
      this.gameContext,
    );
    changePieceLocationCommand.call(
      pieceIdentifier,
      destination,
      "monsterAttack",
    );
  }
}

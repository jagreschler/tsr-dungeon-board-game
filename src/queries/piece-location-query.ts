import type { GameContext } from "../contexts/game-context.ts";
import { readBoardPositionsFromStore } from "../repositories/board-position-repository.ts";

export class PieceLocationQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): string | undefined {
    const positions = readBoardPositionsFromStore(
      this.gameContext.boardPositionStore,
    );
    const spaceIdentifier = positions[pieceIdentifier];
    if (spaceIdentifier === undefined || spaceIdentifier === "") {
      return undefined;
    }
    return spaceIdentifier;
  }
}

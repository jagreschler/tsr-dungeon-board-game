import type { GameContext } from "../contexts/game-context.ts";
import { writeBoardPositionToStore } from "../repositories/board-position-repository.ts";

export class ChangePieceLocation {
  constructor(private readonly gameContext: GameContext) {}

  execute(pieceIdentifier: string, spaceIdentifier: string): void {
    const store = this.gameContext.boardPositionStore;
    writeBoardPositionToStore(store, pieceIdentifier, spaceIdentifier);
  }
}

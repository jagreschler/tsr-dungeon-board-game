import type { GameContext } from "../contexts/game-context.ts";
import { HeroMoved, type HeroMovedCause } from "../events/hero-moved.ts";
import { PieceLocationQuery } from "../queries/piece-location-query.ts";
import { writeBoardPositionToStore } from "../repositories/board-position-repository.ts";

export class ChangePieceLocation {
  private readonly findPieceLocationQuery: PieceLocationQuery;

  constructor(private readonly gameContext: GameContext) {
    this.findPieceLocationQuery = new PieceLocationQuery(gameContext);
  }

  call(
    pieceIdentifier: string,
    spaceIdentifier: string,
    events: EventTarget,
    cause: HeroMovedCause,
  ): void {
    const previousSpaceIdentifier =
      this.findPieceLocationQuery.call(pieceIdentifier);
    const store = this.gameContext.boardPositionStore;
    writeBoardPositionToStore(store, pieceIdentifier, spaceIdentifier);
    if (previousSpaceIdentifier === undefined) {
      return;
    }
    const moved = new HeroMoved(
      pieceIdentifier,
      previousSpaceIdentifier,
      spaceIdentifier,
      cause,
    );
    events.dispatchEvent(moved);
  }
}

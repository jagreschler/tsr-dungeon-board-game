import type { GameContext } from "../contexts/game-context.ts";
import { HeroMoved, type HeroMovedCause } from "../events/hero-moved.ts";
import { PieceLocationQuery } from "../queries/piece-location-query.ts";
import { writeBoardPositionToStore } from "../repositories/board-position-repository.ts";

export class ChangePieceLocation {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(
    pieceIdentifier: string,
    spaceIdentifier: string,
    cause: HeroMovedCause,
  ): void {
    const pieceLocationQuery = new PieceLocationQuery(this.gameContext);
    const previousSpaceIdentifier = pieceLocationQuery.call(pieceIdentifier);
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
    const eventBus = this.gameContext.eventBus;
    eventBus.publish(moved);
  }
}

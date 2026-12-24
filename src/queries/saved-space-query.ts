import type { GameContext } from "../contexts/game-context.ts";
import type { Space } from "../models/space.ts";
import { PieceLocationQuery } from "./piece-location-query.ts";
import { SpaceQuery } from "./space-query.ts";

export class SavedSpaceQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): Space | undefined {
    const pieceLocationQuery = new PieceLocationQuery(this.gameContext);
    const spaceIdentifier = pieceLocationQuery.call(pieceIdentifier);
    if (spaceIdentifier === undefined) {
      return undefined;
    }
    const board = this.gameContext.board;
    const spaceQuery = new SpaceQuery(board);
    return spaceQuery.call(spaceIdentifier);
  }
}

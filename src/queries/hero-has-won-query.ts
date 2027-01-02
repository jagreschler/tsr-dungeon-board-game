import { winningGold } from "../catalogs/winning-gold.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { PieceLocationQuery } from "./piece-location-query.ts";
import { StartSpaceIdentifierQuery } from "./start-space-identifier-query.ts";

export class HeroHasWonQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): boolean {
    const board = this.gameContext.board;
    const startSpaceIdentifierQuery = new StartSpaceIdentifierQuery(board);
    const startSpaceIdentifier = startSpaceIdentifierQuery.call();
    if (startSpaceIdentifier === undefined) {
      return false;
    }
    const pieceLocationQuery = new PieceLocationQuery(this.gameContext);
    const spaceIdentifier = pieceLocationQuery.call(pieceIdentifier);
    if (spaceIdentifier !== startSpaceIdentifier) {
      return false;
    }
    const goldTotal = this.gameContext.heroTreasure.goldTotal();
    const characterClass = this.gameContext.player.characterClass;
    const target = winningGold[characterClass];
    return goldTotal >= target;
  }
}

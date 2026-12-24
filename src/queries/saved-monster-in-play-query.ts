import type { GameContext } from "../contexts/game-context.ts";
import type { MonsterInPlay } from "../models/monster-in-play.ts";
import { readMonsterInPlayFromStore } from "../repositories/monster-in-play-repository.ts";
import { PieceLocationQuery } from "./piece-location-query.ts";

export class SavedMonsterInPlayQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): MonsterInPlay | undefined {
    const monsterInPlayStore = this.gameContext.monsterInPlayStore;
    const monsterInPlay = readMonsterInPlayFromStore(monsterInPlayStore);
    if (monsterInPlay === undefined) {
      return undefined;
    }

    const player = this.gameContext.player;
    const pieceLocationQuery = new PieceLocationQuery(this.gameContext);
    const spaceIdentifier = pieceLocationQuery.call(player.identifier);
    if (spaceIdentifier === undefined) {
      return undefined;
    }
    if (spaceIdentifier !== monsterInPlay.spaceIdentifier) {
      return undefined;
    }
    return monsterInPlay;
  }
}

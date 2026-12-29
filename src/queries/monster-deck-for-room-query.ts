import type { GameContext } from "../contexts/game-context.ts";
import type { Deck } from "../models/deck.ts";
import { SpaceQuery } from "./space-query.ts";

export class MonsterDeckForRoomQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(spaceIdentifier: string): Deck<string> | undefined {
    const board = this.gameContext.board;
    const spaceQuery = new SpaceQuery(board);
    const space = spaceQuery.call(spaceIdentifier);
    if (space === undefined) {
      return undefined;
    }
    if (space.kind !== "room") {
      return undefined;
    }
    const monsterDecks = this.gameContext.monsterDecks;
    return monsterDecks[space.level];
  }
}

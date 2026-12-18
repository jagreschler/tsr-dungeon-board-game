import type { GameContext } from "../contexts/game-context.ts";
import type { HeroMovedCause } from "../events/hero-moved.ts";
import { AdjacentSecretDoorsQuery } from "../queries/adjacent-secret-doors-query.ts";
import { SearchableSecretDoorsQuery } from "../queries/searchable-secret-doors-query.ts";
import { EndTurn } from "./end-turn.ts";

export class StopAtSecretDoor {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(
    pieceIdentifier: string,
    spaceIdentifier: string,
    cause: HeroMovedCause,
  ): void {
    if (cause !== "step") { return; }
    const listQuery = this.listAdjacentSecretDoorsQuery();
    const adjacentDoors = listQuery.call(spaceIdentifier);
    if (adjacentDoors.length === 0) { return; }
    const searchableQuery = this.searchableSecretDoorsQuery();
    const searchableDoors = searchableQuery.call(pieceIdentifier, adjacentDoors);
    if (searchableDoors.length === 0) { return; }
    const endTurn = this.endTurnCommand();
    endTurn.call();
  }

  private listAdjacentSecretDoorsQuery(): AdjacentSecretDoorsQuery {
    return new AdjacentSecretDoorsQuery(this.gameContext);
  }

  private searchableSecretDoorsQuery(): SearchableSecretDoorsQuery {
    return new SearchableSecretDoorsQuery(this.gameContext);
  }

  private endTurnCommand(): EndTurn {
    return new EndTurn(this.gameContext);
  }
}

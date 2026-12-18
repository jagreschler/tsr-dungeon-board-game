import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { CanSearchSecretDoorQuery } from "./can-search-secret-door-query.ts";

export class SearchableSecretDoorsQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(
    pieceIdentifier: string,
    secretDoors: readonly SecretDoor[],
  ): SecretDoor[] {
    const canSearchSecretDoorQuery = this.canSearchSecretDoorQuery();
    const searchable: SecretDoor[] = [];
    for (const door of secretDoors) {
      const canSearch = canSearchSecretDoorQuery.call(pieceIdentifier, door);
      if (canSearch === true) {
        searchable.push(door);
      }
    }
    return searchable;
  }

  private canSearchSecretDoorQuery(): CanSearchSecretDoorQuery {
    return new CanSearchSecretDoorQuery(this.gameContext);
  }
}

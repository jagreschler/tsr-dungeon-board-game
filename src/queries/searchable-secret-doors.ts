import type { GameContext } from "../contexts/game-context.ts";
import { SecretDoorDiscoveries } from "../models/secret-door-discoveries.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export class SearchableSecretDoors {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(
    pieceIdentifier: string,
    secretDoors: readonly SecretDoor[],
  ): SecretDoor[] {
    const found = this.gameContext.secretDoorsFound;
    const turn = this.gameContext.turn;
    const doors = SecretDoorDiscoveries.open(pieceIdentifier, found);
    const searchable: SecretDoor[] = [];
    for (const door of secretDoors) {
      const canSearch = doors.canSearch(door, turn);
      if (canSearch === true) {
        searchable.push(door);
      }
    }
    return searchable;
  }
}

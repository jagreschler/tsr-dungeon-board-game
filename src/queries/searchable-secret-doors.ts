import type { GameContext } from "../contexts/game-context.ts";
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
    const turn = this.gameContext.turn;
    if (turn.ended === true) { return []; }
    if (turn.searchedForSecretDoors === true) { return []; }
    const secretDoorsFound = this.gameContext.secretDoorsFound;
    const searchable: SecretDoor[] = [];
    for (const door of secretDoors) {
      const alreadyFound = secretDoorsFound.hasFound(pieceIdentifier, door);
      if (alreadyFound === false) {
        searchable.push(door);
      }
    }
    return searchable;
  }
}

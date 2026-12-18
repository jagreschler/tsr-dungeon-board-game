import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export class CanSearchSecretDoorQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string, door: SecretDoor): boolean {
    const turn = this.gameContext.turn;
    if (turn.ended === true) {
      return false;
    }
    if (turn.searchedForSecretDoors === true) {
      return false;
    }
    const secretDoorsFound = this.gameContext.secretDoorsFound;
    const alreadyFound = secretDoorsFound.hasFound(pieceIdentifier, door);
    if (alreadyFound === true) {
      return false;
    }
    return true;
  }
}

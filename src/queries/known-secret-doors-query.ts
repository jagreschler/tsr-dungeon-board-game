import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export class KnownSecretDoorsQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): readonly SecretDoor[] {
    const secretDoorsFound = this.gameContext.secretDoorsFound;
    const doors = secretDoorsFound.doorsFoundBy(pieceIdentifier);
    return doors;
  }
}

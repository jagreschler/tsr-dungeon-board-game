import type { GameContext } from "../contexts/game-context.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { listDoorsFoundByPlayer } from "./secret-door-discoverers.ts";

export class KnownSecretDoors {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): readonly SecretDoor[] {
    const secretDoorsFound = this.gameContext.secretDoorsFound;
    const discoverers = secretDoorsFound.discoverers;
    const doors = listDoorsFoundByPlayer(discoverers, pieceIdentifier);
    return doors;
  }
}

import type { GameContext } from "../contexts/game-context.ts";
import { listHasDoor } from "../models/secret-door-list.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export class UsableSecretDoors {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): readonly SecretDoor[] {
    const secretDoorsFound = this.gameContext.secretDoorsFound;
    const foundByPiece = secretDoorsFound.doorsFoundBy(pieceIdentifier);
    const turn = this.gameContext.turn;
    const foundThisTurn = turn.secretDoorsFoundThisTurn;
    const usable: SecretDoor[] = [];
    for (const door of foundByPiece) {
      const foundEarlierThisTurn = listHasDoor(foundThisTurn, door);
      if (foundEarlierThisTurn === true) {
        continue;
      }
      usable.push(door);
    }
    return usable;
  }
}

import type { GameContext } from "../contexts/game-context.ts";
import { includesDoor, type SecretDoor } from "../models/secret-door.ts";
import { KnownSecretDoorsQuery } from "./known-secret-doors-query.ts";

export class UsableSecretDoorsQuery {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(pieceIdentifier: string): readonly SecretDoor[] {
    const knownSecretDoorsQuery = this.knownSecretDoorsQuery();
    const foundByPiece = knownSecretDoorsQuery.call(pieceIdentifier);
    const turn = this.gameContext.turn;
    const foundThisTurn = turn.secretDoorsFoundThisTurn;
    const usable: SecretDoor[] = [];
    for (const door of foundByPiece) {
      const foundEarlierThisTurn = includesDoor(foundThisTurn, door);
      if (foundEarlierThisTurn === true) {
        continue;
      }
      usable.push(door);
    }
    return usable;
  }

  private knownSecretDoorsQuery(): KnownSecretDoorsQuery {
    return new KnownSecretDoorsQuery(this.gameContext);
  }
}

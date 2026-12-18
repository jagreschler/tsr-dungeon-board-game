import type { GameContext } from "../contexts/game-context.ts";
import { copyDoor, includesDoor } from "../models/secret-door-list.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { KnownSecretDoors } from "../queries/known-secret-doors.ts";
import { writeSecretDoorDiscoverersToStore } from "../repositories/secret-door-discoverers-repository.ts";

export class SaveSecretDoorSearch {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(
    pieceIdentifier: string,
    outcome: { found: boolean; door: SecretDoor },
  ): void {
    const turn = this.gameContext.turn;
    turn.searchedForSecretDoors = true;
    if (outcome.found === false) {
      return;
    }
    const knownSecretDoorsQuery = this.knownSecretDoorsQuery();
    const foundByPiece = knownSecretDoorsQuery.call(pieceIdentifier);
    const secretDoorsFound = this.gameContext.secretDoorsFound;
    const foundThisTurn = turn.secretDoorsFoundThisTurn;
    const listed = includesDoor(foundByPiece, outcome.door);
    const foundEarlierThisTurn = includesDoor(foundThisTurn, outcome.door);
    const alreadyUsable = listed === true && foundEarlierThisTurn === false;
    secretDoorsFound.recordFound(pieceIdentifier, outcome.door);
    const doorStore = this.gameContext.doorStore;
    writeSecretDoorDiscoverersToStore(doorStore, secretDoorsFound.discoverers);
    if (alreadyUsable === true) {
      return;
    }
    if (foundEarlierThisTurn === true) {
      return;
    }
    foundThisTurn.push(copyDoor(outcome.door));
  }

  private knownSecretDoorsQuery(): KnownSecretDoors {
    return new KnownSecretDoors(this.gameContext);
  }
}

import type { GameContext } from "../contexts/game-context.ts";
import { writeSecretDoorDiscoverersToStore } from "../repositories/secret-door-discoverers-repository.ts";
import { writeTurnToStore } from "../repositories/turn-repository.ts";

export class ForgetSecretDoors {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(playerIdentifier: string): void {
    const found = this.gameContext.secretDoorsFound;
    found.forget(playerIdentifier);
    const turn = this.gameContext.turn;
    turn.secretDoorsFoundThisTurn.length = 0;
    const doorStore = this.gameContext.doorStore;
    writeSecretDoorDiscoverersToStore(doorStore, found.discoverers);
    writeTurnToStore(doorStore, turn);
  }
}

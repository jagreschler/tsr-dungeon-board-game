import type { GameContext } from "../contexts/game-context.ts";
import { writeTurnToStore } from "../repositories/turn-repository.ts";

export class ForgetSecretDoors {
  constructor(private readonly gameContext: GameContext) {}

  execute(playerIdentifier: string): void {
    const found = this.gameContext.secretDoorsFound;
    found.forget(playerIdentifier);
    const turn = this.gameContext.turn;
    turn.secretDoorsFoundThisTurn.length = 0;
    const doorStore = this.gameContext.doorStore;
    writeTurnToStore(doorStore, turn);
  }
}

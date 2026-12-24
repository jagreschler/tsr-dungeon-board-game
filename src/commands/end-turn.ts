import type { GameContext } from "../contexts/game-context.ts";
import { TurnEnded } from "../events/turn-ended.ts";
import { writeTurnToStore } from "../repositories/turn-repository.ts";

export class EndTurn {
  private readonly gameContext: GameContext;

  constructor(gameContext: GameContext) {
    this.gameContext = gameContext;
  }

  call(): void {
    const turn = this.gameContext.turn;
    if (turn.ended === true) {
      return;
    }
    turn.ended = true;
    const doorStore = this.gameContext.doorStore;
    writeTurnToStore(doorStore, turn);
    const eventBus = this.gameContext.eventBus;
    const ended = new TurnEnded();
    eventBus.publish(ended);
  }
}

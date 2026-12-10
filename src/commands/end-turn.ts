import type { GameContext } from "../contexts/game-context.ts";
import { TurnEnded } from "../events/turn-ended.ts";
import { writeTurnToStore } from "../repositories/turn-repository.ts";

export class EndTurn {
  constructor(private readonly gameContext: GameContext) {}

  execute(): void {
    const turn = this.gameContext.turn;
    if (turn.ended === true) {
      return;
    }
    turn.ended = true;
    const doorStore = this.gameContext.doorStore;
    writeTurnToStore(doorStore, turn);
    const events = this.gameContext.events;
    const ended = new TurnEnded();
    events.dispatchEvent(ended);
  }
}

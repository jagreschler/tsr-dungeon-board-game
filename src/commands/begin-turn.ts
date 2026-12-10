import type { GameContext } from "../contexts/game-context.ts";
import { TurnBegan } from "../events/turn-began.ts";

export class BeginTurn {
  constructor(private readonly gameContext: GameContext) {}

  run(): void {
    const turn = this.gameContext.turn;
    if (turn.hasSkipPending() === true) {
      turn.clearSkipPending();
      turn.recordEnded();
      return;
    }
    turn.recordBegun();
    const eventBus = this.gameContext.eventBus;
    const began = new TurnBegan();
    eventBus.publish(began);
  }
}

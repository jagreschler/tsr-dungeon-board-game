import type { GameContext } from "../contexts/game-context.ts";
import { TurnEnded } from "../events/turn-ended.ts";
import type { Turn } from "../models/turn.ts";

export class EndTurn {
  private readonly turn: Turn;
  private readonly events: EventTarget;

  constructor(gameContext: GameContext) {
    this.turn = gameContext.turn;
    this.events = gameContext.events;
  }

  execute(): void {
    if (this.turn.hasEnded() === true) {
      return;
    }
    this.turn.recordEnded();
    const ended = new TurnEnded();
    this.events.dispatchEvent(ended);
  }
}

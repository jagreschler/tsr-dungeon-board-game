import { TurnBegan } from "../events/turn-began.ts";
import { TurnEnded } from "../events/turn-ended.ts";

export class Turn {
  private ended = false;
  private turnsToSkip = 0;

  constructor(private readonly events: EventTarget) {}

  hasEnded(): boolean {
    return this.ended;
  }

  end(): void {
    if (this.ended) {
      return;
    }
    this.ended = true;
    this.events.dispatchEvent(new TurnEnded());
  }

  skipNextTurn(): void {
    this.turnsToSkip += 1;
  }

  begin(): void {
    if (this.turnsToSkip > 0) {
      this.turnsToSkip -= 1;
      this.ended = true;
      return;
    }
    this.ended = false;
    this.events.dispatchEvent(new TurnBegan());
  }
}

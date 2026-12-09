import { TurnBegan } from "../events/turn-began.ts";

export class Turn {
  private ended = false;
  private attacked = false;
  private turnsToSkip = 0;

  constructor(private readonly events: EventTarget) {}

  hasEnded(): boolean {
    return this.ended;
  }

  recordEnded(): void {
    this.ended = true;
  }

  hasAttacked(): boolean {
    return this.attacked;
  }

  recordAttack(): void {
    this.attacked = true;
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
    this.attacked = false;
    this.events.dispatchEvent(new TurnBegan());
  }
}

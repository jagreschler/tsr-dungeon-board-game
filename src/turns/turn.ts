export const EVENT_TURN_BEGAN = "TurnBegan";
export const EVENT_TURN_ENDED = "TurnEnded";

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
    this.events.dispatchEvent(new CustomEvent(EVENT_TURN_ENDED));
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
    this.events.dispatchEvent(new CustomEvent(EVENT_TURN_BEGAN));
  }
}

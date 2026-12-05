export const EVENT_TURN_BEGAN = "TurnBegan";
export const EVENT_TURN_ENDED = "TurnEnded";

export class Turn {
  private ended = false;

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

  begin(): void {
    this.ended = false;
    this.events.dispatchEvent(new CustomEvent(EVENT_TURN_BEGAN));
  }
}

export const EVENT_TURN_BEGAN = "TurnBegan";

export class TurnBegan extends Event {
  static readonly eventName = EVENT_TURN_BEGAN;

  constructor() {
    super(TurnBegan.eventName);
  }
}

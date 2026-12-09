export const EVENT_TURN_ENDED = "TurnEnded";

export class TurnEnded extends Event {
  static readonly eventName = EVENT_TURN_ENDED;

  constructor() {
    super(TurnEnded.eventName);
  }
}

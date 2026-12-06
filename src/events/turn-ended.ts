export const EVENT_TURN_ENDED = "TurnEnded";

export class TurnEnded extends Event {
  constructor() {
    super(EVENT_TURN_ENDED);
  }
}

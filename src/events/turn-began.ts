export const EVENT_TURN_BEGAN = "TurnBegan";

export class TurnBegan extends Event {
  constructor() {
    super(EVENT_TURN_BEGAN);
  }
}

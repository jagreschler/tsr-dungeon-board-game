export const EVENT_PLAY_CHANGED = "PlayChanged";

export class PlayChanged extends Event {
  static readonly eventName = EVENT_PLAY_CHANGED;

  constructor() {
    super(PlayChanged.eventName);
  }
}

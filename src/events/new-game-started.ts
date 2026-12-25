export const EVENT_NEW_GAME_STARTED = "NewGameStarted";

export class NewGameStarted extends Event {
  static readonly eventName = EVENT_NEW_GAME_STARTED;

  constructor() {
    super(NewGameStarted.eventName);
  }
}

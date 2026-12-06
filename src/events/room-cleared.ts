export const EVENT_ROOM_CLEARED = "RoomCleared";

export class RoomCleared extends Event {
  static readonly eventName = EVENT_ROOM_CLEARED;

  constructor(readonly spaceIdentifier: string) {
    super(RoomCleared.eventName);
  }
}

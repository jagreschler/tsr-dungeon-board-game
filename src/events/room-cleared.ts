export const EVENT_ROOM_CLEARED = "RoomCleared";

export class RoomCleared extends Event {
  constructor(readonly spaceIdentifier: string) {
    super(EVENT_ROOM_CLEARED);
  }
}

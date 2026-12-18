import type { RoomType } from "../models/room-type.ts";

export const EVENT_ROOM_ENTERED = "RoomEntered";

export class RoomEntered extends Event {
  static readonly eventName = EVENT_ROOM_ENTERED;

  constructor(
    readonly roomType: RoomType,
    readonly spaceIdentifier: string,
  ) {
    super(RoomEntered.eventName);
  }
}

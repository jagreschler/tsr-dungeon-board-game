import type { RoomType } from "../board/room-type.ts";

export const EVENT_ROOM_ENTERED = "RoomEntered";

export class RoomEntered extends Event {
  constructor(
    readonly roomType: RoomType,
    readonly spaceIdentifier: string,
  ) {
    super(EVENT_ROOM_ENTERED);
  }
}

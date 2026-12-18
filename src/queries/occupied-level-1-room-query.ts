import type { Space } from "../models/space.ts";

export class OccupiedLevel1RoomQuery {
  call(space: Space | undefined): boolean {
    if (space === undefined) {
      return false;
    }
    if (space.kind !== "room") {
      return false;
    }
    return space.level === 1;
  }
}

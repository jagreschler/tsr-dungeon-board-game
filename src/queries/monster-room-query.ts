import type { Space } from "../models/space.ts";

export class MonsterRoomQuery {
  call(space: Space | undefined): boolean {
    if (space === undefined) {
      return false;
    }
    if (space.kind !== "room") {
      return false;
    }
    if (space.level === 1) {
      return true;
    }
    if (space.level === 2) {
      return true;
    }
    if (space.level === 3) {
      return true;
    }
    if (space.level === 4) {
      return true;
    }
    return space.level === 5;
  }
}

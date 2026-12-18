import type { Space } from "../models/space.ts";

export function isOccupiedLevel1Room(
  space: Space | undefined,
): boolean {
  if (space === undefined) {
    return false;
  }

  return space.kind === "room" && space.level === 1;
}

import type { Board } from "../models/board.ts";

export function startSpaceIdentifier(board: Board): string | undefined {
  for (const space of board.spaces) {
    if (space.isStart) {
      return space.identifier;
    }
  }
  return undefined;
}

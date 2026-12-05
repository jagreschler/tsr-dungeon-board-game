import type { Board } from "./board.ts";

export function startSpaceIdentifier(board: Board): string | undefined {
  for (const space of board.spaces) {
    if (space.isStart) {
      return space.identifier;
    }
  }
  return undefined;
}

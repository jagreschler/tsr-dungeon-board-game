import type { Board } from "../models/board.ts";
import type { Space } from "../models/space.ts";

export function findSpace(board: Board, identifier: string): Space | undefined {
  return board.spaces.find((space) => {
    return space.identifier === identifier;
  });
}

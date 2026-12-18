import type { Board } from "../models/board.ts";
import type { Space } from "../models/space.ts";

export class SpaceQuery {
  private readonly board: Board;

  constructor(board: Board) {
    this.board = board;
  }

  call(identifier: string): Space | undefined {
    return this.board.spaces.find((space) => {
      return space.identifier === identifier;
    });
  }
}

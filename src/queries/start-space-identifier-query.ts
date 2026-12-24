import type { Board } from "../models/board.ts";

export class StartSpaceIdentifierQuery {
  private readonly board: Board;

  constructor(board: Board) {
    this.board = board;
  }

  call(): string | undefined {
    for (const space of this.board.spaces) {
      if (space.isStart === true) {
        return space.identifier;
      }
    }
    return undefined;
  }
}

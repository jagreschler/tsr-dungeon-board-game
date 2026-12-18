import type { Board } from "../models/board.ts";
import type { Space } from "../models/space.ts";
import type { SpaceKind } from "../models/space-kind.ts";

export class SpacesByKindQuery {
  private readonly board: Board;

  constructor(board: Board) {
    this.board = board;
  }

  call<Kind extends SpaceKind>(kind: Kind): Extract<Space, { kind: Kind }>[] {
    return this.board.spaces.filter(
      (space): space is Extract<Space, { kind: Kind }> => {
        return space.kind === kind;
      },
    );
  }
}

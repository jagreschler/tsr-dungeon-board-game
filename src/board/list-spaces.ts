import type { Board } from "../models/board.ts";
import type { Space } from "../models/space.ts";
import type { SpaceKind } from "../models/space-kind.ts";

export function listSpacesByKind<Kind extends SpaceKind>(
  board: Board,
  kind: Kind,
): Extract<Space, { kind: Kind }>[] {
  return board.spaces.filter((space): space is Extract<Space, { kind: Kind }> => {
    return space.kind === kind;
  });
}

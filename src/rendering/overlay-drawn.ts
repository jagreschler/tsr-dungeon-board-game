import type { Board } from "../board/board.ts";
import type { BoardLayout } from "../board/space-placement.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

export const EVENT_OVERLAY_DRAWN = "OverlayDrawn";

export type OverlayDrawnDetail = {
  svg: SVGSVGElement;
  overlay: SVGGElement;
  board: Board;
  layout: BoardLayout;
  stepCounts: ReadonlyMap<string, number>;
  playerIdentifier: string;
  secretDoorsToSearch: readonly SecretDoor[];
  foundSecretDoors: readonly SecretDoor[];
  turnHasEnded: boolean;
};

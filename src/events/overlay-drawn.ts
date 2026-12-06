import type { Board } from "../board/board.ts";
import type { BoardLayout } from "../board/space-placement.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";

export const EVENT_OVERLAY_DRAWN = "OverlayDrawn";

export class OverlayDrawn extends Event {
  static readonly eventName = EVENT_OVERLAY_DRAWN;

  constructor(
    readonly svg: SVGSVGElement,
    readonly overlay: SVGGElement,
    readonly board: Board,
    readonly layout: BoardLayout,
    readonly stepCounts: ReadonlyMap<string, number>,
    readonly playerIdentifier: string,
    readonly secretDoorsToSearch: readonly SecretDoor[],
    readonly foundSecretDoors: readonly SecretDoor[],
    readonly turnHasEnded: boolean,
  ) {
    super(OverlayDrawn.eventName);
  }
}

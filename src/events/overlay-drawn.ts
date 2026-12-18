import type { Board } from "../models/board.ts";
import type { BoardLayout } from "../models/space-placement.ts";
import type { SecretDoor } from "../models/secret-door.ts";

export const EVENT_OVERLAY_DRAWN = "OverlayDrawn";

export class OverlayDrawn extends Event {
  static readonly eventName = EVENT_OVERLAY_DRAWN;

  constructor(
    readonly svg: SVGSVGElement,
    readonly overlay: SVGGElement,
    readonly board: Board,
    readonly layout: BoardLayout,
    readonly playerIdentifier: string,
    readonly secretDoorsToSearch: readonly SecretDoor[],
    readonly foundSecretDoors: readonly SecretDoor[],
  ) {
    super(OverlayDrawn.eventName);
  }
}

import type { Board } from "../board/board.ts";
import { findSpace } from "../board/find-space.ts";
import type { BoardLayout } from "../board/space-placement.ts";
import type { ClearedRooms } from "../combat/cleared-rooms.ts";
import { EVENT_ROOM_CLEARED } from "../events/room-cleared.ts";
import { appendGraveMarker } from "./append-grave-marker.ts";
import {
  overlayElements,
  spaceIdentifierFrom,
} from "../events/grave-marker-events.ts";
import { EVENT_OVERLAY_DRAWN } from "../events/overlay-drawn.ts";
import { SVG_NAMESPACE } from "./svg-namespace.ts";

export class GraveMarkers {
  private readonly roomIdentifiers = new Set<string>();
  private svg: SVGSVGElement | undefined;
  private overlay: SVGGElement | undefined;

  constructor(
    private readonly board: Board,
    private readonly layout: BoardLayout,
  ) {}

  listen(clearedRooms: ClearedRooms, session: EventTarget): void {
    for (const spaceIdentifier of clearedRooms.spaceIdentifiers()) {
      this.rememberIfRoom(spaceIdentifier);
    }
    clearedRooms.addEventListener(EVENT_ROOM_CLEARED, (event) => {
      this.onRoomCleared(event);
    });
    session.addEventListener(EVENT_OVERLAY_DRAWN, (event) => {
      this.onOverlayDrawn(event);
    });
  }

  private onRoomCleared(event: Event): void {
    const spaceIdentifier = spaceIdentifierFrom(event);
    if (spaceIdentifier === undefined) {
      return;
    }
    this.rememberIfRoom(spaceIdentifier);
    this.paint();
  }

  private onOverlayDrawn(event: Event): void {
    const drawn = overlayElements(event);
    if (drawn === undefined) {
      return;
    }
    this.svg = drawn.svg;
    this.overlay = drawn.overlay;
    this.paint();
  }

  private rememberIfRoom(spaceIdentifier: string): void {
    const space = findSpace(this.board, spaceIdentifier);
    if (space === undefined) {
      return;
    }
    if (space.kind !== "room") {
      return;
    }
    this.roomIdentifiers.add(spaceIdentifier);
  }

  private paint(): void {
    if (this.svg === undefined) {
      return;
    }
    if (this.overlay === undefined) {
      return;
    }
    const previous = this.svg.querySelector("[data-grave-markers]");
    if (previous !== null) {
      previous.remove();
    }
    if (this.roomIdentifiers.size === 0) {
      return;
    }
    const group = document.createElementNS(SVG_NAMESPACE, "g");
    group.setAttribute("data-grave-markers", "true");
    for (const spaceIdentifier of this.roomIdentifiers) {
      appendGraveMarker(group, this.layout, spaceIdentifier);
    }
    this.overlay.before(group);
  }
}

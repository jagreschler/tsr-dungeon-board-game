import type { Board } from "../models/board.ts";
import { SpaceQuery } from "../queries/space-query.ts";
import type { BoardLayout } from "../models/space-placement.ts";
import type { ClearedRooms } from "../repositories/cleared-rooms.ts";
import { listen } from "../events/listen.ts";
import { OverlayDrawn } from "../events/overlay-drawn.ts";
import { RoomCleared } from "../events/room-cleared.ts";
import { appendGraveMarker } from "./append-grave-marker.ts";
import { SVG_NAMESPACE } from "./svg-namespace.ts";

export class GraveMarkers {
  private readonly roomIdentifiers = new Set<string>();
  private svg: SVGSVGElement | undefined;
  private overlay: SVGGElement | undefined;

  constructor(
    private readonly board: Board,
    private readonly layout: BoardLayout,
  ) {}

  listenForGraveEvents(
    clearedRooms: ClearedRooms,
    eventBus: EventTarget,
  ): void {
    for (const spaceIdentifier of clearedRooms.spaceIdentifiers()) {
      this.rememberIfRoom(spaceIdentifier);
    }
    listen(eventBus, RoomCleared, (event) => {
      this.onRoomCleared(event);
    });
    listen(eventBus, OverlayDrawn, (event) => {
      this.onOverlayDrawn(event);
    });
  }

  private onRoomCleared(event: RoomCleared): void {
    this.rememberIfRoom(event.spaceIdentifier);
    this.paint();
  }

  private onOverlayDrawn(event: OverlayDrawn): void {
    this.svg = event.svg;
    this.overlay = event.overlay;
    this.paint();
  }

  private rememberIfRoom(spaceIdentifier: string): void {
    const spaceQuery = new SpaceQuery(this.board);
    const space = spaceQuery.call(spaceIdentifier);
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

import { findPlacement } from "../board/find-placement.ts";
import type { OverlayDrawnDetail } from "../rendering/overlay-drawn.ts";
import { EVENT_OVERLAY_DRAWN } from "../rendering/overlay-drawn.ts";
import { pointForDoor } from "../rendering/append-door-markers.ts";
import { SVG_NAMESPACE } from "../rendering/svg-namespace.ts";

const FOUND_FILL = "#e6c15a";
const FOUND_STROKE = "#f3e2c4";
const FOUND_RADIUS = 14;

export class FoundSecretDoorMarks {
  listen(session: EventTarget): void {
    session.addEventListener(EVENT_OVERLAY_DRAWN, (event) => {
      this.onOverlay(event);
    });
  }

  private onOverlay(event: Event): void {
    if ((event instanceof CustomEvent) === false) {
      return;
    }

    const detail = event.detail as OverlayDrawnDetail;
    const group = document.createElementNS(SVG_NAMESPACE, "g");
    group.setAttribute("data-found-secret-door-marks", "true");

    for (const door of detail.foundSecretDoors) {
      const fromPlacement = findPlacement(
        detail.layout,
        door.fromSpaceIdentifier,
      );
      const toPlacement = findPlacement(
        detail.layout,
        door.toSpaceIdentifier,
      );
      if (fromPlacement === undefined || toPlacement === undefined) {
        continue;
      }

      const point = pointForDoor(
        detail.board,
        door.fromSpaceIdentifier,
        door.toSpaceIdentifier,
        fromPlacement,
        toPlacement,
      );
      const marker = document.createElementNS(SVG_NAMESPACE, "circle");
      marker.setAttribute("data-found-secret-door", "true");
      marker.setAttribute("data-player-identifier", detail.playerIdentifier);
      marker.setAttribute(
        "data-from-space-identifier",
        door.fromSpaceIdentifier,
      );
      marker.setAttribute("data-to-space-identifier", door.toSpaceIdentifier);
      marker.setAttribute("cx", String(point.x));
      marker.setAttribute("cy", String(point.y));
      marker.setAttribute("r", String(FOUND_RADIUS));
      marker.setAttribute("fill", FOUND_FILL);
      marker.setAttribute("stroke", FOUND_STROKE);
      marker.setAttribute("stroke-width", "3");
      group.append(marker);
    }

    detail.overlay.append(group);
  }
}

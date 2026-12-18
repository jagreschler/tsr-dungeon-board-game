import { SpacePlacementQuery } from "../queries/space-placement-query.ts";
import type { EventBus } from "../events/event-bus.ts";
import { listen } from "../events/listen.ts";
import { OverlayDrawn } from "../events/overlay-drawn.ts";
import { pointForDoor } from "./append-door-markers.ts";
import { SVG_NAMESPACE } from "./svg-namespace.ts";

const FOUND_FILL = "#e6c15a";
const FOUND_STROKE = "#f3e2c4";
const FOUND_RADIUS = 14;

export class FoundSecretDoorMarks {
  listenForOverlayDrawn(eventBus: EventBus): void {
    listen(eventBus, OverlayDrawn, (event) => {
      this.onOverlay(event);
    });
  }

  private onOverlay(event: OverlayDrawn): void {
    const group = document.createElementNS(SVG_NAMESPACE, "g");
    group.setAttribute("data-found-secret-door-marks", "true");

    for (const door of event.foundSecretDoors) {
      const spacePlacementQuery = new SpacePlacementQuery(event.layout);
      const fromPlacement = spacePlacementQuery.call(door.fromSpaceIdentifier);
      const toPlacement = spacePlacementQuery.call(door.toSpaceIdentifier);
      if (fromPlacement === undefined) {
        continue;
      }
      if (toPlacement === undefined) {
        continue;
      }

      const point = pointForDoor(
        event.board,
        door.fromSpaceIdentifier,
        door.toSpaceIdentifier,
        fromPlacement,
        toPlacement,
      );
      const marker = document.createElementNS(SVG_NAMESPACE, "circle");
      marker.setAttribute("data-found-secret-door", "true");
      marker.setAttribute("data-player-identifier", event.playerIdentifier);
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

    event.overlay.append(group);
  }
}

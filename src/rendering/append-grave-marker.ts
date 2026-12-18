import { centerOfBox } from "../models/board-grid.ts";
import { SpacePlacementQuery } from "../queries/space-placement-query.ts";
import { boxFromPlacement } from "../models/placement-box.ts";
import type { BoardLayout } from "../models/space-placement.ts";
import { SVG_NAMESPACE } from "./svg-namespace.ts";

const GRAVE_FILL = "#6b3e26";
const GRAVE_MARK = "#e6d3b3";
const GRAVE_RADIUS = 12;
const CROSS_ARM = 7;

export function appendGraveMarker(
  group: SVGGElement,
  layout: BoardLayout,
  spaceIdentifier: string,
): void {
  const spacePlacementQuery = new SpacePlacementQuery(layout);
  const placement = spacePlacementQuery.call(spaceIdentifier);
  if (placement === undefined) {
    return;
  }

  const center = centerOfBox(boxFromPlacement(placement));
  const marker = document.createElementNS(SVG_NAMESPACE, "g");
  marker.setAttribute("data-grave-marker", "true");
  marker.setAttribute("data-space-identifier", spaceIdentifier);
  marker.setAttribute("role", "img");
  marker.setAttribute("aria-label", "Grave marker");

  const stone = document.createElementNS(SVG_NAMESPACE, "circle");
  stone.setAttribute("cx", String(center.x));
  stone.setAttribute("cy", String(center.y));
  stone.setAttribute("r", String(GRAVE_RADIUS));
  stone.setAttribute("fill", GRAVE_FILL);
  marker.append(stone);
  appendCross(marker, center.x, center.y);
  group.append(marker);
}

function appendCross(marker: SVGGElement, x: number, y: number): void {
  appendArm(marker, x, y - CROSS_ARM, x, y + CROSS_ARM);
  appendArm(marker, x - CROSS_ARM, y, x + CROSS_ARM, y);
}

function appendArm(
  marker: SVGGElement,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
): void {
  const arm = document.createElementNS(SVG_NAMESPACE, "line");
  arm.setAttribute("x1", String(x1));
  arm.setAttribute("y1", String(y1));
  arm.setAttribute("x2", String(x2));
  arm.setAttribute("y2", String(y2));
  arm.setAttribute("stroke", GRAVE_MARK);
  arm.setAttribute("stroke-width", "2");
  marker.append(arm);
}

import type { OutlinePoint, PlacementShape } from "../models/traced-space.ts";
import type { SpacePlacement } from "../models/space-placement.ts";

export function createSpacePlacement(
  spaceIdentifier: string,
  x: number,
  y: number,
  width: number,
  height: number,
  shape: PlacementShape = "rect",
  outline: OutlinePoint[] = [],
): SpacePlacement {
  return {
    spaceIdentifier,
    x,
    y,
    width,
    height,
    shape,
    outline,
  };
}

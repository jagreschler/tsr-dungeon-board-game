import type { Board } from "../models/board.ts";
import { boxOutline } from "../factories/box-outline-factory.ts";
import { centerOfBox } from "../models/board-grid.ts";
import { SpacePlacementQuery } from "../queries/space-placement-query.ts";
import { SpaceQuery } from "../queries/space-query.ts";
import { boxFromPlacement } from "../models/placement-box.ts";
import type { BoardLayout, SpacePlacement } from "../models/space-placement.ts";
import type { Space } from "../models/space.ts";
import type { BoardPoint } from "../rendering/shared-wall-point.ts";
import { pointOnSharedWall } from "../rendering/shared-wall-point.ts";
import { storedDoorMarkInkGaps } from "./stored-door-mark-ink-gaps.ts";

export function storedDoorMarkEnds(
  board: Board,
  layout: BoardLayout,
  fromIdentifier: string,
  toIdentifier: string,
): { start: BoardPoint; end: BoardPoint } | undefined {
  const inkGap = storedDoorMarkInkGaps.get(
    [fromIdentifier, toIdentifier].sort().join(" "),
  );
  if (inkGap !== undefined) {
    return { start: inkGap.start, end: inkGap.end };
  }

  const spaceQuery = new SpaceQuery(board);
  const fromSpace = spaceQuery.call(fromIdentifier);
  const toSpace = spaceQuery.call(toIdentifier);
  const spacePlacementQuery = new SpacePlacementQuery(layout);
  const fromPlacement = spacePlacementQuery.call(fromIdentifier);
  const toPlacement = spacePlacementQuery.call(toIdentifier);
  if (
    fromSpace === undefined ||
    toSpace === undefined ||
    fromPlacement === undefined ||
    toPlacement === undefined
  ) {
    return undefined;
  }

  const fromCenter = centerOfBox(boxFromPlacement(fromPlacement));
  const toCenter = centerOfBox(boxFromPlacement(toPlacement));
  const fromIsHall = isHallKind(fromSpace);
  const toIsHall = isHallKind(toSpace);
  const fromHasWall = spaceHasDoorWall(fromSpace);
  const toHasWall = spaceHasDoorWall(toSpace);
  const fromOutline = outlineOf(fromPlacement);
  const toOutline = outlineOf(toPlacement);

  if (toIsHall && fromHasWall && fromIsHall === false) {
    return {
      start: toCenter,
      end: pointOnSharedWall(fromOutline, toOutline),
    };
  }

  if (fromIsHall && toHasWall) {
    return {
      start: fromCenter,
      end: pointOnSharedWall(toOutline, fromOutline),
    };
  }

  return {
    start: fromCenter,
    end: pointOnSharedWall(fromOutline, toOutline),
  };
}

function isHallKind(space: Space): boolean {
  return (
    space.kind === "corridor" ||
    space.kind === "mainStaircase"
  );
}

function spaceHasDoorWall(space: Space): boolean {
  return space.kind === "room" || space.kind === "chamber";
}

function outlineOf(placement: SpacePlacement): BoardPoint[] {
  if (placement.outline.length >= 2) {
    return placement.outline;
  }

  return boxOutline(
    placement.x,
    placement.y,
    placement.width,
    placement.height,
  );
}

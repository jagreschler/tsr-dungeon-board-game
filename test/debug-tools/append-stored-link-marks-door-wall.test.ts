import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { centerOfBox } from "../../src/models/board-grid.ts";
import { boxOutline } from "../../src/factories/box-outline-factory.ts";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { SpacePlacementQuery } from "../../src/queries/space-placement-query.ts";
import { boxFromPlacement } from "../../src/models/placement-box.ts";
import { appendStoredLinkMarks } from "../../src/debug-tools/append-stored-link-marks.ts";
import { storedDoorMarkInkGaps } from "../../src/debug-tools/stored-door-mark-ink-gaps.ts";
import {
  REFERENCE_BOARD_IMAGE_PATH,
  readReferenceBoardLuminance,
} from "../../src/debug-tools/read-reference-board-luminance.ts";
import { SVG_NAMESPACE } from "../../src/rendering/svg-namespace.ts";

const STROKE_RADIUS_IN_PIXELS = 2.5;
const DASH_ON_IN_PIXELS = 14;
const DASH_OFF_IN_PIXELS = 10;
const ABYSS_LUMINANCE_MIN = 90;
const ABYSS_LUMINANCE_MAX = 205;

function pairKey(left: string, right: string): string {
  return [left, right].sort().join(" ");
}

const hasReferenceBoard = existsSync(REFERENCE_BOARD_IMAGE_PATH);

describe("stored door marks stop on the shared wall", () => {
  it("ends each door and secret stroke on a shared wall", () => {
    const parent = document.createElementNS(SVG_NAMESPACE, "g");
    const marks = appendStoredLinkMarks(parent, dungeonBoard, dungeonLayout);
    const lines = [...marks.querySelectorAll("[data-stored-link-mark]")];
    const offTheWall: string[] = [];
    let checked = 0;

    for (const line of lines) {
      const kind = line.getAttribute("data-link-kind");
      if (kind !== "door" && kind !== "secretDoor") {
        continue;
      }

      const fromIdentifier = line.getAttribute("data-from-space-identifier");
      const toIdentifier = line.getAttribute("data-to-space-identifier");
      if (fromIdentifier === null || toIdentifier === null) {
        continue;
      }

      const start = {
        x: Number(line.getAttribute("x1")),
        y: Number(line.getAttribute("y1")),
      };
      const end = {
        x: Number(line.getAttribute("x2")),
        y: Number(line.getAttribute("y2")),
      };
      const inkGap = storedDoorMarkInkGaps.get(
        pairKey(fromIdentifier, toIdentifier),
      );
      const onTheWall =
        inkGap !== undefined
          ? samePoint(start, inkGap.start) && samePoint(end, inkGap.end)
          : stopsOnSharedWall(start, end, fromIdentifier, toIdentifier);

      checked += 1;
      if (onTheWall === false) {
        offTheWall.push(`${fromIdentifier} ${toIdentifier}`);
      }
    }

    expect(checked > 0).toBe(true);
    expect(offTheWall, offTheWall.join("\n")).toEqual([]);
  });

  it.skipIf(hasReferenceBoard === false)(
    "draws every door and secret stroke on printed stone or ink, never abyss gray",
    () => {
      const board = readReferenceBoardLuminance();
      const parent = document.createElementNS(SVG_NAMESPACE, "g");
      const marks = appendStoredLinkMarks(parent, dungeonBoard, dungeonLayout);
      const lines = [...marks.querySelectorAll("[data-stored-link-mark]")];
      const grayCrossings: string[] = [];
      let checked = 0;

      for (const line of lines) {
        const kind = line.getAttribute("data-link-kind");
        if (kind !== "door" && kind !== "secretDoor") {
          continue;
        }

        const fromIdentifier = line.getAttribute("data-from-space-identifier");
        const toIdentifier = line.getAttribute("data-to-space-identifier");
        if (fromIdentifier === null || toIdentifier === null) {
          continue;
        }

        const key = pairKey(fromIdentifier, toIdentifier);
        const startX = Number(line.getAttribute("x1"));
        const startY = Number(line.getAttribute("y1"));
        const endX = Number(line.getAttribute("x2"));
        const endY = Number(line.getAttribute("y2"));
        const abyss = countAbyssPixelsOnStroke(
          board,
          startX,
          startY,
          endX,
          endY,
          kind === "secretDoor",
        );
        checked += 1;
        if (abyss > 0) {
          grayCrossings.push(`${key} ${kind} ${abyss}px`);
        }
      }

      expect(checked > 0).toBe(true);
      expect(grayCrossings, grayCrossings.join("\n")).toEqual([]);
    },
  );
});

function samePoint(
  left: { x: number; y: number },
  right: { x: number; y: number },
): boolean {
  return left.x === right.x && left.y === right.y;
}

function stopsOnSharedWall(
  start: { x: number; y: number },
  end: { x: number; y: number },
  fromIdentifier: string,
  toIdentifier: string,
): boolean {
  const fromOutline = wallOutline(fromIdentifier);
  const toOutline = wallOutline(toIdentifier);
  const fromCenter = centerOf(fromIdentifier);
  const toCenter = centerOf(toIdentifier);

  for (const point of [start, end]) {
    const fromWall = distanceToOutline(point, fromOutline);
    const toWall = distanceToOutline(point, toOutline);
    const wall = fromWall < toWall ? fromWall : toWall;
    const fromCenterDistance = Math.hypot(
      point.x - fromCenter.x,
      point.y - fromCenter.y,
    );
    const toCenterDistance = Math.hypot(
      point.x - toCenter.x,
      point.y - toCenter.y,
    );
    const center =
      fromCenterDistance < toCenterDistance
        ? fromCenterDistance
        : toCenterDistance;
    if (wall < center) {
      return true;
    }
  }

  return false;
}

function centerOf(identifier: string): { x: number; y: number } {
  const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
  const placement = spacePlacementQuery.call(identifier);
  if (placement === undefined) {
    return { x: 0, y: 0 };
  }
  return centerOfBox(boxFromPlacement(placement));
}

function wallOutline(identifier: string): { x: number; y: number }[] {
  const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
  const placement = spacePlacementQuery.call(identifier);
  if (placement === undefined) {
    return [];
  }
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

function distanceToOutline(
  point: { x: number; y: number },
  outline: readonly { x: number; y: number }[],
): number {
  let best = Number.POSITIVE_INFINITY;

  for (let index = 0; index < outline.length; index += 1) {
    const start = outline[index];
    const end = outline[(index + 1) % outline.length];
    if (start === undefined || end === undefined) {
      continue;
    }

    const distance = distanceToSegment(point, start, end);
    if (distance < best) {
      best = distance;
    }
  }

  return best;
}

function distanceToSegment(
  point: { x: number; y: number },
  start: { x: number; y: number },
  end: { x: number; y: number },
): number {
  const spanX = end.x - start.x;
  const spanY = end.y - start.y;
  const spanLengthSquared = spanX * spanX + spanY * spanY;
  if (spanLengthSquared === 0) {
    return Math.hypot(point.x - start.x, point.y - start.y);
  }

  const along =
    ((point.x - start.x) * spanX + (point.y - start.y) * spanY) /
    spanLengthSquared;
  const clamped = Math.max(0, Math.min(1, along));
  const closestX = start.x + clamped * spanX;
  const closestY = start.y + clamped * spanY;
  return Math.hypot(point.x - closestX, point.y - closestY);
}

function countAbyssPixelsOnStroke(
  board: ReturnType<typeof readReferenceBoardLuminance>,
  startX: number,
  startY: number,
  endX: number,
  endY: number,
  dashed: boolean,
): number {
  const spanX = endX - startX;
  const spanY = endY - startY;
  const distance = Math.hypot(spanX, spanY);
  const samples = Math.max(Math.ceil(distance), 1);
  const stepX = spanX / samples;
  const stepY = spanY / samples;
  const radiusSquared = STROKE_RADIUS_IN_PIXELS * STROKE_RADIUS_IN_PIXELS + 0.25;
  const seen = new Set<number>();
  let abyss = 0;
  const dashCycle = DASH_ON_IN_PIXELS + DASH_OFF_IN_PIXELS;

  for (let index = 0; index <= samples; index += 1) {
    const along = index * (distance / samples);
    if (dashed && along % dashCycle > DASH_ON_IN_PIXELS) {
      continue;
    }

    const centerX = startX + stepX * index;
    const centerY = startY + stepY * index;
    const pixelX = Math.round(centerX);
    const pixelY = Math.round(centerY);
    const radius = 3;

    for (let offsetY = -radius; offsetY <= radius; offsetY += 1) {
      for (let offsetX = -radius; offsetX <= radius; offsetX += 1) {
        if (offsetX * offsetX + offsetY * offsetY > radiusSquared) {
          continue;
        }

        const x = pixelX + offsetX;
        const y = pixelY + offsetY;
        if (x < 0 || y < 0 || x >= board.width || y >= board.height) {
          continue;
        }

        const pixelIndex = y * board.width + x;
        if (seen.has(pixelIndex)) {
          continue;
        }

        seen.add(pixelIndex);
        const luminance = board.luminance[pixelIndex] ?? 0;
        if (
          luminance >= ABYSS_LUMINANCE_MIN &&
          luminance <= ABYSS_LUMINANCE_MAX
        ) {
          abyss += 1;
        }
      }
    }
  }

  return abyss;
}

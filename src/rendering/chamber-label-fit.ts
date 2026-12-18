import type { BoardBox } from "../models/board-grid.ts";
import type { OutlinePoint } from "../models/traced-space.ts";

export const GLYPH_WIDTH = 0.62;
const INSET = 4;
const LINE_GAP = 1.15;
const MAX_FONT_SIZE = 16;
const MIN_FONT_SIZE = 7;

export type FittedLabel = {
  lines: string[];
  fontSize: number;
  centerX: number;
  firstBaseline: number;
  lineHeight: number;
};

export function chordAt(outline: OutlinePoint[], y: number): { left: number; right: number } | undefined {
  const hits: number[] = [];
  for (let index = 0; index < outline.length; index += 1) {
    const start = outline[index];
    const end = outline[(index + 1) % outline.length];
    if (start === undefined || end === undefined || start.y === end.y) {
      continue;
    }
    const crosses = (start.y <= y && end.y > y) || (end.y <= y && start.y > y);
    if (crosses === false) {
      continue;
    }
    hits.push(start.x + ((y - start.y) / (end.y - start.y)) * (end.x - start.x));
  }
  if (hits.length < 2) {
    return undefined;
  }
  return { left: Math.min(...hits), right: Math.max(...hits) };
}

export function fitChamberLabel(printedName: string, box: BoardBox, outline: OutlinePoint[]): FittedLabel {
  const words = printedName.split(" ");
  const room = outline.length >= 3 ? outline : boxOutline(box);
  const heights = room.map((point) => point.y);
  const minY = Math.min(...heights);
  const maxY = Math.max(...heights);
  for (let count = 1; count <= Math.min(3, words.length); count += 1) {
    const lines = splitLines(words, count);
    const lengths = lines.map((line) => line.length);
    const longest = Math.max(...lengths);
    for (let fontSize = MAX_FONT_SIZE; fontSize >= MIN_FONT_SIZE; fontSize -= 1) {
      const placed = tryPlace(lines, longest, fontSize, room, minY, maxY);
      if (placed !== undefined) {
        return placed;
      }
    }
  }
  return {
    lines: words,
    fontSize: MIN_FONT_SIZE,
    centerX: box.x + box.width / 2,
    firstBaseline: box.y + box.height / 2,
    lineHeight: MIN_FONT_SIZE * LINE_GAP,
  };
}

function tryPlace(
  lines: string[],
  longest: number,
  fontSize: number,
  outline: OutlinePoint[],
  minY: number,
  maxY: number,
): FittedLabel | undefined {
  const lineWidth = longest * fontSize * GLYPH_WIDTH;
  const lineHeight = fontSize * LINE_GAP;
  for (let step = 1; step < 16; step += 1) {
    const firstBaseline = minY + ((maxY - minY) * step) / 16 - ((lines.length - 1) * lineHeight) / 2;
    let left = Number.NEGATIVE_INFINITY;
    let right = Number.POSITIVE_INFINITY;
    let fits = true;
    for (let index = 0; index < lines.length; index += 1) {
      const baseline = firstBaseline + index * lineHeight;
      for (const sampleY of [baseline - fontSize * 0.65, baseline, baseline + fontSize * 0.25]) {
        const chord = chordAt(outline, sampleY);
        if (chord === undefined) {
          fits = false;
          break;
        }
        left = Math.max(left, chord.left + INSET);
        right = Math.min(right, chord.right - INSET);
      }
      if (fits === false) {
        break;
      }
    }
    if (fits === true && right - left >= lineWidth) {
      return { lines, fontSize, centerX: (left + right) / 2, firstBaseline, lineHeight };
    }
  }
  return undefined;
}

function splitLines(words: string[], lineCount: number): string[] {
  const lines: string[] = [];
  const size = Math.ceil(words.length / lineCount);
  for (let index = 0; index < words.length; index += size) {
    const slice = words.slice(index, index + size);
    lines.push(slice.join(" "));
  }
  return lines;
}

function boxOutline(box: BoardBox): OutlinePoint[] {
  return [
    { x: box.x, y: box.y },
    { x: box.x + box.width, y: box.y },
    { x: box.x + box.width, y: box.y + box.height },
    { x: box.x, y: box.y + box.height },
  ];
}

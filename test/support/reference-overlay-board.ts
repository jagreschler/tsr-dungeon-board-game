import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach } from "vitest";
import { bindReferenceOverlay } from "../../src/debug-tools/bind-reference-overlay.ts";
import { paintMoveGlow } from "../../src/rendering/paint-move-glow.ts";
import { SVG_NAMESPACE } from "../../src/rendering/svg-namespace.ts";

const boardStyles = readFileSync(
  join(dirname(fileURLToPath(import.meta.url)), "../../src/style.css"),
  "utf8",
);

const unbinders: Array<() => void> = [];

beforeEach(() => {
  const style = document.createElement("style");
  style.setAttribute("data-board-styles", "true");
  style.textContent = boardStyles;
  document.head.append(style);
});

afterEach(() => {
  for (const unbind of unbinders) {
    unbind();
  }
  unbinders.length = 0;
  document.body.replaceChildren();
  const boardStylesElement = document.querySelector("[data-board-styles]");
  if (boardStylesElement !== null) {
    boardStylesElement.remove();
  }
});

export function boardSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NAMESPACE, "svg");
  svg.setAttribute("class", "dungeon-board");
  const playOverlay = document.createElementNS(SVG_NAMESPACE, "g");
  playOverlay.setAttribute("data-play-overlay", "true");
  svg.append(playOverlay);
  return svg;
}

export function paintedGlow(svg: SVGSVGElement): SVGRectElement {
  const highlight = document.createElementNS(SVG_NAMESPACE, "g");
  highlight.setAttribute("data-move-highlight", "room-level-03-orange-14");
  const rect = document.createElementNS(SVG_NAMESPACE, "rect");
  paintMoveGlow(rect);
  highlight.append(rect);
  const playOverlay = svg.querySelector("[data-play-overlay]");
  if (playOverlay !== null) {
    playOverlay.append(highlight);
  }
  return rect;
}

export function pressB(): void {
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "b" }));
}

export function glowBoard(): HTMLDivElement {
  const board = document.createElement("div");
  board.className = "dungeon-board";
  document.body.append(board);
  return board;
}

export function glowFill(board: HTMLElement): string {
  const style = getComputedStyle(board);
  return style.getPropertyValue("--move-glow-fill");
}

export function glowStrokeWidth(board: HTMLElement): string {
  const style = getComputedStyle(board);
  const width = style.getPropertyValue("--move-glow-stroke-width");
  return width.trim();
}

export function bindOverlay(
  svg: SVGSVGElement,
  isLocal: boolean,
  imageIsPresent: boolean,
): void {
  const unbind = bindReferenceOverlay(svg, isLocal, async () => {
    return imageIsPresent;
  });
  unbinders.push(unbind);
}

import { describe, expect, it } from "vitest";
import {
  bindOverlay,
  boardSvg,
  glowBoard,
  glowFill,
  glowStrokeWidth,
  paintedGlow,
  pressB,
} from "../../src/test-support/reference-overlay-board.ts";

describe("bindReferenceOverlay", () => {
  it("softens the move glow while the overlay is on and restores it when off", async () => {
    const svg = boardSvg();
    document.body.append(svg);
    const glow = paintedGlow(svg);
    bindOverlay(svg, true, true);

    expect(glow.getAttribute("fill") ?? "").toContain("0.42");
    expect(glow.getAttribute("stroke-width")).toBe("3");
    expect(glowFill(glowBoard())).toContain("0.42");
    expect(glowStrokeWidth(glowBoard())).toBe("3px");

    pressB();
    await Promise.resolve();

    expect(svg.getAttribute("data-reference-overlay-visible")).toBe("true");
    expect(glow.getAttribute("fill") ?? "").toContain("0.42");
    expect(glow.getAttribute("stroke-width")).toBe("3");
    const overlayOnBoard = glowBoard();
    overlayOnBoard.setAttribute(
      "data-reference-overlay-visible",
      svg.getAttribute("data-reference-overlay-visible") ?? "",
    );
    expect(glowFill(overlayOnBoard)).toContain("0.1");
    expect(glowStrokeWidth(overlayOnBoard)).toBe("1px");

    pressB();
    await Promise.resolve();

    expect(svg.hasAttribute("data-reference-overlay-visible")).toBe(false);
    expect(glowFill(glowBoard())).toContain("0.42");
    expect(glowStrokeWidth(glowBoard())).toBe("3px");
  });
});

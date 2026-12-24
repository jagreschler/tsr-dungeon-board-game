import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { appendMoveStepLabels } from "../../src/debug-tools/append-move-step-labels.ts";
import { GenerateMoveHighlights } from "../../src/rendering/generate-move-highlights.ts";
import { SVG_NAMESPACE } from "../../src/rendering/svg-namespace.ts";

describe("appendMoveStepLabels", () => {
  it("writes the step count on each highlighted space", () => {
    const reachable = new Set(["main-staircase", "corridor-1098-942"]);
    const stepCounts = new Map([
      ["main-staircase", 1],
      ["corridor-1098-942", 1],
    ]);
    const parent = document.createElementNS(SVG_NAMESPACE, "g");
    const highlights = new GenerateMoveHighlights(
      dungeonBoard,
      dungeonLayout,
      reachable,
    );
    parent.append(highlights.element());

    const labels = appendMoveStepLabels(parent, dungeonLayout, stepCounts);
    const gallery = labels.querySelector(
      "[data-move-step-label='main-staircase']",
    );
    const hall = labels.querySelector(
      "[data-move-step-label='corridor-1098-942']",
    );

    expect(labels.getAttribute("data-move-step-labels")).toBe("true");
    expect(labels.getAttribute("pointer-events")).toBe("none");
    expect(gallery?.textContent).toBe("1");
    expect(hall?.textContent).toBe("1");
  });
});

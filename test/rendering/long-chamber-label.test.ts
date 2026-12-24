import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { SpacePlacementQuery } from "../../src/queries/space-placement-query.ts";
import { chordAt, GLYPH_WIDTH } from "../../src/rendering/chamber-label-fit.ts";
import { GenerateBoard } from "../../src/rendering/generate-board.ts";

const LONG_NAMES = [
  "Torture Chamber",
  "Queen's Treasure Room",
  "King's Library",
  "Wizard's Laboratory",
];

describe("long chamber labels", () => {
  it("keeps a long chamber name inside its room", () => {
    const svg = new GenerateBoard(dungeonBoard, dungeonLayout).svg();

    for (const name of LONG_NAMES) {
      const text = svg.querySelector(`[data-printed-name="${name}"]`);
      expect(text === null, name).toBe(false);
      if (text === null) {
        continue;
      }

      const group = text.parentElement;
      const identifier = group?.getAttribute("data-space-identifier") ?? "";
      const spacePlacementQuery = new SpacePlacementQuery(dungeonLayout);
      const placement = spacePlacementQuery.call(identifier);
      expect(placement === undefined, name).toBe(false);
      if (placement === undefined) {
        continue;
      }

      const fontSize = Number(text.getAttribute("font-size"));
      const spans = text.querySelectorAll("tspan");
      expect(spans.length > 0, name).toBe(true);

      for (const span of spans) {
        const line = span.textContent ?? "";
        const y = Number(span.getAttribute("y"));
        const x = Number(span.getAttribute("x"));
        const lineWidth = line.length * fontSize * GLYPH_WIDTH;
        const chord = chordAt(placement.outline, y);
        expect(chord === undefined, name).toBe(false);
        if (chord === undefined) {
          continue;
        }

        const left = x - lineWidth / 2;
        const right = x + lineWidth / 2;
        expect(left >= chord.left - 1, `${name}: ${line}`).toBe(true);
        expect(right <= chord.right + 1, `${name}: ${line}`).toBe(true);
      }
    }
  });
});

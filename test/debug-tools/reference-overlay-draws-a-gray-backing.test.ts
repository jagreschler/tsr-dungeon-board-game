import { describe, expect, it } from "vitest";
import {
  bindOverlay,
  boardSvg,
  pressB,
} from "../../src/test-support/reference-overlay-board.ts";

describe("bindReferenceOverlay", () => {
  it("draws a gray backing under the overlay image and toggles it with B", async () => {
    const svg = boardSvg();
    bindOverlay(svg, true, true);

    expect(svg.querySelector("[data-reference-overlay-backing]") === null).toBe(
      true,
    );

    pressB();
    await Promise.resolve();

    const overlay = svg.querySelector("[data-reference-overlay]");
    const backing = svg.querySelector("[data-reference-overlay-backing]");
    const image = overlay?.querySelector("image");
    expect(backing === null).toBe(false);
    expect(backing?.tagName.toLowerCase()).toBe("rect");
    expect(backing?.getAttribute("fill")).toBe("#808080");
    expect(backing?.getAttribute("x")).toBe("0");
    expect(backing?.getAttribute("y")).toBe("0");
    expect(backing?.getAttribute("width")).toBe("2200");
    expect(backing?.getAttribute("height")).toBe("1702");
    expect(backing?.getAttribute("pointer-events")).toBe("none");
    expect(backing?.nextElementSibling).toBe(image);
    expect(overlay?.nextElementSibling?.getAttribute("data-play-overlay")).toBe(
      "true",
    );
    expect(svg.getAttribute("data-reference-overlay-visible")).toBe("true");

    pressB();
    await Promise.resolve();

    expect(overlay?.getAttribute("display")).toBe("none");
    expect(svg.hasAttribute("data-reference-overlay-visible")).toBe(false);
  });
});

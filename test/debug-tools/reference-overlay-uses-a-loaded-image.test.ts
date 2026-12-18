import { describe, expect, it } from "vitest";
import { ReferenceImageLoaded } from "../../src/events/reference-image-loaded.ts";
import {
  bindOverlay,
  boardSvg,
  pressB,
} from "../../src/test-support/reference-overlay-board.ts";

describe("bindReferenceOverlay", () => {
  it("does nothing when the local image is missing", async () => {
    const svg = boardSvg();
    bindOverlay(svg, true, false);

    pressB();
    await Promise.resolve();

    expect(svg.querySelector("[data-reference-overlay]") === null).toBe(true);
  });

  it("shows a loaded image on B when the local PNG is missing", async () => {
    const svg = boardSvg();
    bindOverlay(svg, true, false);

    svg.dispatchEvent(
      new ReferenceImageLoaded("blob:picked-board", 2200, 1702),
    );
    pressB();
    await Promise.resolve();

    const image = svg.querySelector("[data-reference-overlay] image");
    expect(image?.getAttribute("href")).toBe("blob:picked-board");
    expect(svg.getAttribute("data-reference-overlay-visible")).toBe("true");
  });

  it("updates the overlay image if a file is loaded while B is on", async () => {
    const svg = boardSvg();
    bindOverlay(svg, true, true);

    pressB();
    await Promise.resolve();
    expect(
      svg.querySelector("[data-reference-overlay] image")?.getAttribute("href") ??
        "",
    ).toContain("reference-board-map.png");

    svg.dispatchEvent(
      new ReferenceImageLoaded("blob:picked-board", 2200, 1702),
    );

    expect(
      svg.querySelector("[data-reference-overlay] image")?.getAttribute("href"),
    ).toBe("blob:picked-board");
    expect(svg.getAttribute("data-reference-overlay-visible")).toBe("true");
  });
});

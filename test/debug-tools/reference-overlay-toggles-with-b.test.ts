import { describe, expect, it } from "vitest";
import {
  bindOverlay,
  boardSvg,
  pressB,
} from "../../src/test-support/reference-overlay-board.ts";

describe("bindReferenceOverlay", () => {
  it("shows the overlay on B and hides it on B again", async () => {
    const svg = boardSvg();
    bindOverlay(svg, true, true);

    expect(svg.querySelector("[data-reference-overlay]") === null).toBe(true);

    pressB();
    await Promise.resolve();

    const overlay = svg.querySelector("[data-reference-overlay]");
    expect(overlay === null).toBe(false);
    expect(overlay?.getAttribute("pointer-events")).toBe("none");
    expect(overlay?.getAttribute("display") === "none").toBe(false);
    expect(overlay?.nextElementSibling?.getAttribute("data-play-overlay")).toBe(
      "true",
    );

    const image = overlay?.querySelector("image");
    expect(image === null || image === undefined).toBe(false);
    expect(image?.getAttribute("opacity")).toBe("0.5");
    expect(image?.getAttribute("pointer-events")).toBe("none");
    expect(image?.getAttribute("x")).toBe("0");
    expect(image?.getAttribute("y")).toBe("0");
    expect(image?.getAttribute("width")).toBe("2200");
    expect(image?.getAttribute("height")).toBe("1702");
    expect(image?.getAttribute("href") ?? "").toContain(
      "reference-board-map.png",
    );

    pressB();
    await Promise.resolve();

    expect(overlay?.getAttribute("display")).toBe("none");
  });
});

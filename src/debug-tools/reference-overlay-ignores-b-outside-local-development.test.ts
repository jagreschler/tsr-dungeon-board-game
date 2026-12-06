import { describe, expect, it } from "vitest";
import {
  bindOverlay,
  boardSvg,
  pressB,
} from "../test-support/reference-overlay-board.ts";

describe("bindReferenceOverlay", () => {
  it("does not listen for B when not in local development", async () => {
    const svg = boardSvg();
    bindOverlay(svg, false, true);

    pressB();
    await Promise.resolve();

    expect(svg.querySelector("[data-reference-overlay]") === null).toBe(true);
  });
});

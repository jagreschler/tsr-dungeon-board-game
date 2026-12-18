import { afterEach, describe, expect, it } from "vitest";
import { DebugMode } from "../../src/debug-tools/debug-mode.ts";
import { SVG_NAMESPACE } from "../../src/rendering/svg-namespace.ts";
import { bindMonsterCardPreview } from "../../src/debug-tools/bind-monster-card-preview.ts";

const unbinders: Array<() => void> = [];

const previewKeys = [
  { chord: "G", key: "g", shiftKey: false, monsterName: "Goblins" },
  { chord: "H", key: "h", shiftKey: false, monsterName: "Hobgoblins" },
  { chord: "R", key: "r", shiftKey: false, monsterName: "Giant Rats" },
  { chord: "Shift+G", key: "g", shiftKey: true, monsterName: "Goblins" },
  { chord: "Shift+H", key: "h", shiftKey: true, monsterName: "Hobgoblins" },
  { chord: "Shift+L", key: "l", shiftKey: true, monsterName: "Giant Lizard" },
  { chord: "Shift+R", key: "r", shiftKey: true, monsterName: "Giant Rats" },
];

afterEach(() => {
  for (const unbind of unbinders) {
    unbind();
  }
  unbinders.length = 0;
  document.body.replaceChildren();
});

function boardSvg(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NAMESPACE, "svg");
  svg.setAttribute("class", "dungeon-board");
  document.body.append(svg);
  return svg;
}

function bindPreview(debugMode: DebugMode): void {
  const unbind = bindMonsterCardPreview(boardSvg(), debugMode.isOn());
  unbinders.push(unbind);
}

function pressKey(key: string, shiftKey: boolean): void {
  const event = new KeyboardEvent("keydown", { key, shiftKey });
  window.dispatchEvent(event);
}

function debugOn(): DebugMode {
  return new DebugMode("?debug", false);
}

describe("bindMonsterCardPreview", () => {
  it.each(previewKeys)(
    "shows $monsterName on $chord while debug is on",
    ({ key, shiftKey, monsterName }) => {
      const debugMode = debugOn();
      expect(debugMode.isOn()).toBe(true);
      bindPreview(debugMode);
      pressKey(key, shiftKey);

      const overlay = document.querySelector("[data-monster-card-overlay]");
      expect(overlay instanceof HTMLElement).toBe(true);
      if (overlay instanceof HTMLElement === false) {
        return;
      }

      const name = overlay.querySelector(".card-stats-name");
      expect(name instanceof HTMLElement).toBe(true);
      if (name instanceof HTMLElement === false) {
        return;
      }
      expect(name.textContent).toBe(monsterName);

      const video = overlay.querySelector("video");
      if (shiftKey) {
        expect(video === null).toBe(true);
      } else {
        expect(video === null).toBe(false);
      }
    },
  );

  it("does not show the giant lizard card on L", () => {
    const debugMode = debugOn();
    expect(debugMode.isOn()).toBe(true);
    bindPreview(debugMode);
    pressKey("l", false);

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay === null).toBe(true);
  });

  it("does not show a card on G when debug is off", () => {
    const debugMode = new DebugMode("", false);
    expect(debugMode.isOn()).toBe(false);
    bindPreview(debugMode);
    pressKey("g", false);

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay === null).toBe(true);
  });
});

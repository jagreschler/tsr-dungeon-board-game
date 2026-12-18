import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { Deck } from "../../src/models/deck.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../../src/test-support/draw-play-overlay.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { bindReferenceOverlay } from "../../src/debug-tools/bind-reference-overlay.ts";
import {
  EVENT_REFERENCE_IMAGE_LOADED,
  ReferenceImageLoaded,
} from "../../src/events/reference-image-loaded.ts";
import { ReferenceImageFile } from "../../src/debug-tools/reference-image-file.ts";
import { ReferenceImagePicker } from "../../src/debug-tools/reference-image-picker.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("ReferenceImagePicker", () => {
  it("does not add the picker unless it is placed", () => {
    const svg = boardSvg();
    document.body.append(svg);

    expect(document.querySelector("[data-reference-image-picker]") === null).toBe(
      true,
    );
  });

  it("places the picker immediately after the board on the page", () => {
    const svg = boardSvg();
    document.body.append(svg);
    new ReferenceImagePicker(svg).place();

    expect(svg.nextElementSibling?.getAttribute("data-reference-image-picker")).toBe(
      "true",
    );
    expect(
      document.querySelector("[data-reference-image-picker] button")?.textContent,
    ).toBe("Load reference image");
  });

  it("does not fall back onto the page if the board is not attached yet", async () => {
    const svg = boardSvg();
    new ReferenceImagePicker(svg).place();
    await Promise.resolve();

    expect(document.querySelector("[data-reference-image-picker]") === null).toBe(
      true,
    );

    document.body.append(svg);
    expect(svg.nextElementSibling === null).toBe(true);
  });

  it("does not add a second picker if place is called again", () => {
    const svg = boardSvg();
    document.body.append(svg);
    const picker = new ReferenceImagePicker(svg);
    picker.place();
    picker.place();

    expect(document.querySelectorAll("[data-reference-image-picker]").length).toBe(
      1,
    );
  });

  it("publishes ReferenceImageLoaded from a picked 2200×1702 file and leaves no warning", async () => {
    const svg = placedPicker(
      new ReferenceImageFile(async () => {
        return { width: 2200, height: 1702 };
      }),
    );

    let loaded: ReferenceImageLoaded | undefined;
    svg.addEventListener(EVENT_REFERENCE_IMAGE_LOADED, (event) => {
      if ((event instanceof ReferenceImageLoaded) === false) {
        return;
      }
      loaded = event;
    });

    await chooseFile(pngFile("jasper-dungeon-map-standard-orientation.png"));

    expect(loaded === undefined).toBe(false);
    expect(loaded?.href.startsWith("blob:")).toBe(true);
    expect(loaded?.width).toBe(2200);
    expect(loaded?.height).toBe(1702);
    expect(warningMessage()?.hidden).toBe(true);
  });

  it("still loads a wrong-size image and shows a short size warning", async () => {
    const svg = placedPicker(
      new ReferenceImageFile(async () => {
        return { width: 100, height: 50 };
      }),
    );

    let loaded: ReferenceImageLoaded | undefined;
    svg.addEventListener(EVENT_REFERENCE_IMAGE_LOADED, (event) => {
      if ((event instanceof ReferenceImageLoaded) === false) {
        return;
      }
      loaded = event;
    });

    await chooseFile(pngFile("tiny.png"));

    expect(loaded === undefined).toBe(false);
    expect(loaded?.href.startsWith("blob:")).toBe(true);
    expect(loaded?.width).toBe(100);
    expect(loaded?.height).toBe(50);
    expect(warningMessage()?.hidden).toBe(false);
    expect(warningMessage()?.textContent ?? "").toContain("100×50");
    expect(warningMessage()?.textContent ?? "").toContain("2200×1702");
  });

  it("lets B show the picked image when the local PNG is missing", async () => {
    const svg = placedPicker(
      new ReferenceImageFile(async () => {
        return { width: 2200, height: 1702 };
      }),
    );
    bindReferenceOverlay(svg, true, async () => {
      return false;
    });

    await chooseFile(pngFile("jasper-dungeon-map-standard-orientation.png"));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "b" }));
    await Promise.resolve();

    const image = svg.querySelector("[data-reference-overlay] image");
    expect(image === null).toBe(false);
    expect(image?.getAttribute("href") ?? "").toMatch(/^blob:/);
    expect(svg.getAttribute("data-reference-overlay-visible")).toBe("true");
  });
});

function boardSvg(): SVGSVGElement {
  const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
  const gameContext = buildGameContextForTest();
  const fight = new HeroAttackMonster(gameContext);
  return drawPlayOverlay(
    session,
    dungeonBoard,
    dungeonLayout,
    new Deck([]),
    fight,
  );
}

function placedPicker(imageFile: ReferenceImageFile): SVGSVGElement {
  const svg = boardSvg();
  document.body.append(svg);
  new ReferenceImagePicker(svg, imageFile).place();
  return svg;
}

function pngFile(name: string): File {
  return new File([new Uint8Array([137, 80, 78, 71])], name, {
    type: "image/png",
  });
}

async function chooseFile(file: File): Promise<void> {
  const input = document.querySelector(
    "[data-reference-image-picker] input[type='file']",
  );
  if ((input instanceof HTMLInputElement) === false) {
    throw new Error("missing file input");
  }

  Object.defineProperty(input, "files", {
    configurable: true,
    value: [file],
  });
  input.dispatchEvent(new Event("change", { bubbles: true }));
  await Promise.resolve();
  await Promise.resolve();
}

function warningMessage(): HTMLParagraphElement | null {
  const message = document.querySelector(
    "[data-reference-image-picker-message]",
  );
  if (message instanceof HTMLParagraphElement) {
    return message;
  }

  return null;
}

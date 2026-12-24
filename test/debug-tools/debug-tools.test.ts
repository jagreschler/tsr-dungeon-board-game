import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { BoardDrawing } from "../../src/events/board-drawing.ts";
import { BoardDrawn } from "../../src/events/board-drawn.ts";
import { placeBoard } from "../../src/rendering/place-board.ts";
import { DebugMode } from "../../src/debug-tools/debug-mode.ts";
import { DebugTools } from "../../src/debug-tools/debug-tools.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("DebugTools", () => {
  it("adds L and D overlays and places the picker after the board", () => {
    const { host, svg } = placedBoardWithDebug(new DebugMode("?debug"));

    expect(svg.querySelector("[data-stored-link-marks]") === null).toBe(false);
    expect(svg.querySelector("[data-move-step-labels]") === null).toBe(false);
    expect(
      svg.nextElementSibling?.getAttribute("data-reference-image-picker"),
    ).toBe("true");
    expect(host.contains(svg)).toBe(true);
  });

  it("hooks overlay listeners only once if BoardDrawing fires twice", async () => {
    const host = document.createElement("main");
    document.body.append(host);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const tools = new DebugTools(new DebugMode("?debug"));
    tools.listenForBoardEvents(session);

    const eventBus = session.gameContext.eventBus;
    eventBus.publish(new BoardDrawing());
    eventBus.publish(new BoardDrawing());
    const svg = placeBoard(host, session);

    expect(svg.querySelectorAll("[data-stored-link-marks]").length).toBe(1);
    expect(svg.querySelectorAll("[data-move-step-labels]").length).toBe(1);

    await import("../../src/debug-tools/bind-stored-link-marks.ts");
    await Promise.resolve();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "l" }));

    expect(svg.getAttribute("data-stored-link-marks-visible")).toBe("true");
  });

  it("places only one picker if BoardDrawn fires twice", () => {
    const { svg, session } = placedBoardWithDebug(new DebugMode("?debug"));

    const eventBus = session.gameContext.eventBus;
    eventBus.publish(new BoardDrawn(svg));

    expect(
      document.querySelectorAll("[data-reference-image-picker]").length,
    ).toBe(1);
  });

  it("does not wire debug tools when they are not listening", () => {
    const host = document.createElement("main");
    document.body.append(host);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const svg = placeBoard(host, session);

    expect(svg.querySelector("[data-stored-link-marks]") === null).toBe(true);
    expect(svg.querySelector("[data-move-step-labels]") === null).toBe(true);
    expect(svg.nextElementSibling === null).toBe(true);
  });
});

function placedBoardWithDebug(debugMode: DebugMode): {
  host: HTMLElement;
  session: DungeonSession;
  svg: SVGSVGElement;
} {
  const host = document.createElement("main");
  document.body.append(host);
  const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
  const tools = new DebugTools(debugMode);
  tools.listenForBoardEvents(session);
  const svg = placeBoard(host, session);
  return { host, session, svg };
}

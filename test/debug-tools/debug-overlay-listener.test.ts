import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { Deck } from "../../src/models/deck.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { EVENT_OVERLAY_DRAWN } from "../../src/events/overlay-drawn.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../support/draw-play-overlay.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { DebugMode } from "../../src/debug-tools/debug-mode.ts";
import { DebugOverlayListener } from "../../src/debug-tools/debug-overlay-listener.ts";

function show(session: DungeonSession): SVGSVGElement {
  const monsterDeck = new Deck([]);
  const gameContext = buildGameContextForTest();
  const fight = new HeroAttackMonster(gameContext);
  return drawPlayOverlay(
    session,
    dungeonBoard,
    dungeonLayout,
    monsterDeck,
    fight,
  );
}

afterEach(() => {
  document.body.replaceChildren();
});

describe("EVENT_OVERLAY_DRAWN", () => {
  it("is published after the overlay is drawn", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const eventBus = session.gameContext.eventBus;
    let overlayDrawnCount = 0;
    eventBus.addEventListener(EVENT_OVERLAY_DRAWN, () => {
      overlayDrawnCount += 1;
    });

    const svg = show(session);

    expect(overlayDrawnCount).toBe(1);

    svg
      .querySelector("[data-move-highlight='corridor-1098-942']")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(overlayDrawnCount).toBe(2);
  });
});

describe("DebugOverlayListener", () => {
  it("adds L and D overlays when it hears OverlayDrawn", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    new DebugOverlayListener(new DebugMode("?debug")).listenForOverlayDrawn(
      session,
    );
    const svg = show(session);

    expect(svg.querySelector("[data-stored-link-marks]") === null).toBe(false);
    expect(svg.querySelector("[data-move-step-labels]") === null).toBe(false);
    expect(svg.hasAttribute("data-stored-link-marks-visible")).toBe(false);
    expect(svg.hasAttribute("data-move-step-labels-visible")).toBe(false);
  });

  it("shows the L overlay when debugOptions asks for links", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    new DebugOverlayListener(
      new DebugMode("?debug&debugOptions=links"),
    ).listenForOverlayDrawn(session);
    const svg = show(session);

    expect(svg.querySelector("[data-stored-link-marks]") === null).toBe(false);
    expect(svg.getAttribute("data-stored-link-marks-visible")).toBe("true");
    expect(svg.hasAttribute("data-move-step-labels-visible")).toBe(false);
  });

  it("shows the D overlay when debugOptions asks for steps", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    new DebugOverlayListener(
      new DebugMode("?debug&debugOptions=steps"),
    ).listenForOverlayDrawn(session);
    const svg = show(session);

    expect(svg.querySelector("[data-move-step-labels]") === null).toBe(false);
    expect(svg.getAttribute("data-move-step-labels-visible")).toBe("true");
    expect(svg.hasAttribute("data-stored-link-marks-visible")).toBe(false);
  });

  it("binds L when debug mode is on", async () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    new DebugOverlayListener(new DebugMode("?debug")).listenForOverlayDrawn(
      session,
    );
    const svg = show(session);

    await import("../../src/debug-tools/bind-stored-link-marks.ts");
    await Promise.resolve();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "l" }));

    expect(svg.getAttribute("data-stored-link-marks-visible")).toBe("true");
  });

  it("leaves the L overlay hidden after a Hero move", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    new DebugOverlayListener(
      new DebugMode("?debug&debugOptions=links"),
    ).listenForOverlayDrawn(session);
    const svg = show(session);

    expect(svg.getAttribute("data-stored-link-marks-visible")).toBe("true");
    svg.removeAttribute("data-stored-link-marks-visible");

    svg
      .querySelector("[data-move-highlight='corridor-1098-942']")
      ?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    expect(svg.hasAttribute("data-stored-link-marks-visible")).toBe(false);
    expect(svg.querySelector("[data-stored-link-marks]") === null).toBe(false);
  });
});

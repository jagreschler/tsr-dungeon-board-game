import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { Deck } from "../../src/models/deck.ts";
import { DebugMode } from "../../src/debug-tools/debug-mode.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { MonsterCardPreviewListener } from "../../src/event-handlers/monster-card-preview-listener.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { drawPlayOverlay } from "../support/draw-play-overlay.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("MonsterCardPreviewListener", () => {
  it("binds G when debug mode is on via ?debug with isDev false", async () => {
    const debugMode = new DebugMode("?debug", false);
    expect(debugMode.isOn()).toBe(true);

    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    if (debugMode.isOn()) {
      const sessionContext = session.gameContext;
      const eventBus = sessionContext.eventBus;
      new MonsterCardPreviewListener().listenForOverlayDrawn(eventBus);
    }
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
    );
    document.body.append(svg);

    await import("../../src/debug-tools/bind-monster-card-preview.ts");
    await Promise.resolve();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g" }));

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay === null).toBe(false);
    expect(overlay?.querySelector("video") === null).toBe(false);
  });
});

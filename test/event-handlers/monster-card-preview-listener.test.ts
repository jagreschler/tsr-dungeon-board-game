import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { Deck } from "../../src/models/deck.ts";
import { DebugMode } from "../../src/debug-tools/debug-mode.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { MonsterCardPreviewListener } from "../../src/event-handlers/monster-card-preview-listener.ts";
import { heroPiece } from "../../src/pieces/hero-piece.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../../src/test-support/draw-play-overlay.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("MonsterCardPreviewListener", () => {
  it("binds G when debug mode is on via ?debug with isDev false", async () => {
    const debugMode = new DebugMode("?debug", false);
    expect(debugMode.isOn()).toBe(true);

    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    if (debugMode.isOn()) {
      new MonsterCardPreviewListener().listenForOverlayDrawn(session);
    }
    const gameContext = buildGameContextForTest();
    const fight = new HeroAttackMonster(gameContext);
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
      fight,
    );
    document.body.append(svg);

    await import("../../src/cards/bind-monster-card-preview.ts");
    await Promise.resolve();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g" }));

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay === null).toBe(false);
    expect(overlay?.querySelector("video") === null).toBe(false);
  });
});

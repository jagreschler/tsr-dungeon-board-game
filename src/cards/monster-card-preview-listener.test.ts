import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { dungeonLayout } from "../board/dungeon-layout.ts";
import { DebugMode } from "../debug-tools/debug-mode.ts";
import { MonsterDeck } from "../cards/monster-deck.ts";
import { MonsterFight } from "../combat/monster-fight.ts";
import { DungeonSession } from "../dungeon-session.ts";
import { heroPiece } from "../pieces/hero-piece.ts";
import { FairDie } from "../secret-doors/die.ts";
import { drawPlayOverlay } from "../test-support/draw-play-overlay.ts";
import { MonsterCardPreviewListener } from "./monster-card-preview-listener.ts";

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
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      new MonsterDeck([]),
      new MonsterFight("hero", new FairDie()),
    );
    document.body.append(svg);

    await import("./bind-monster-card-preview.ts");
    await Promise.resolve();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g" }));

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay === null).toBe(false);
    expect(overlay?.querySelector("video") === null).toBe(false);
  });
});

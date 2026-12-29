import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { drawPlayOverlay } from "../support/draw-play-overlay.ts";
import { monsterSlug } from "../../src/queries/monster-card-assets-query.ts";
import { Deck } from "../../src/models/deck.ts";
import { monsterDecksWithLevel1 } from "../support/build-game-context-for-test.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("monster encounter clip", () => {
  it("plays the drawn monster's encounter clip", () => {
    const monsterDeck = new Deck(["Skeleton"]);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      monsterDecks: monsterDecksWithLevel1(monsterDeck),
    });
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      monsterDeck,
    );
    document.body.append(svg);
    const highlight = svg.querySelector(
      "[data-move-highlight='room-level-01-caramel-09']",
    );
    expect(highlight instanceof Element).toBe(true);
    if (highlight instanceof Element) {
      highlight.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }

    const clip = document.querySelector("[data-encounter-clip]");
    const fileName = `${monsterSlug("Skeleton")}.mp4`;

    expect(clip instanceof HTMLVideoElement).toBe(true);
    if (clip instanceof HTMLVideoElement) {
      expect(clip.muted).toBe(true);
      expect(clip.getAttribute("src") ?? "").toContain(`cards/${fileName}`);
    }
    expect(
      document.querySelector("[data-card-step]")?.hasAttribute("hidden"),
    ).toBe(true);
  });
});

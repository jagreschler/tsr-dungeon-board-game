import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { Deck } from "../../src/models/deck.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../../src/test-support/draw-play-overlay.ts";
import { createPiece } from "../../src/models/piece.ts";
import type { Die } from "../../src/secret-doors/die.ts";
import { SecretDoorSearchPanel } from "../../src/secret-doors/secret-door-search-panel.ts";

class FixedDie implements Die {
  constructor(private readonly face: number) {}

  roll(): number {
    return this.face;
  }
}

afterEach(() => {
  document.body.replaceChildren();
});

describe("secret door search panel", () => {
  it("shows the die roll when a hero searches and misses", () => {
    const secret = dungeonBoard.connections.find((connection) => {
      return connection.kind === "secretDoor";
    });
    expect(secret === undefined).toBe(false);
    if (secret === undefined) {
      return;
    }

    const hero = createPiece("hero", "hero", secret.fromSpaceIdentifier);
    const searchDie = new FixedDie(6);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      die: searchDie,
      characterClass: "hero",
    });
    const panel = document.createElement("section");
    document.body.append(panel);
    const view = new SecretDoorSearchPanel(panel, session);
    view.listenForSearchEvents();
    const gameContext = buildGameContextForTest();
    const fight = new HeroAttackMonster(gameContext);
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
      fight,
    );

    const search = panel.querySelector("[data-search-secret-door]");
    expect(search === null).toBe(false);
    if (search instanceof Element) {
      search.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }

    const roll = panel.querySelector("[data-secret-door-roll]");
    const token = svg.querySelector("[data-piece-kind='hero']");
    expect(roll?.textContent?.includes("6")).toBe(true);
    expect(roll?.textContent?.includes("stays hidden")).toBe(true);
    expect(token?.getAttribute("data-space-identifier")).toBe(
      secret.fromSpaceIdentifier,
    );
  });
});

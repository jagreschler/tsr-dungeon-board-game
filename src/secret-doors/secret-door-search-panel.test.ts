import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { dungeonLayout } from "../board/dungeon-layout.ts";
import { Deck } from "../cards/deck.ts";
import { MonsterFight } from "../combat/monster-fight.ts";
import { DungeonSession } from "../dungeon-session.ts";
import { FairDie } from "./die.ts";
import { drawPlayOverlay } from "../test-support/draw-play-overlay.ts";
import { createPiece } from "../pieces/piece.ts";
import type { Die } from "./die.ts";
import { SecretDoorSearchPanel } from "./secret-door-search-panel.ts";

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
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      die: new FixedDie(6),
      characterClass: "hero",
    });
    const panel = document.createElement("section");
    document.body.append(panel);
    const view = new SecretDoorSearchPanel(panel, session);
    view.listenForClicksAndGameEvents();
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      new Deck([]),
      new MonsterFight("hero", new FairDie()),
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

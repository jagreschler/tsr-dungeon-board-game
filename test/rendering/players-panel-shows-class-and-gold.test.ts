import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { PlayersPanel } from "../../src/rendering/players-panel.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("players panel", () => {
  it("shows that player's hero class and gold total", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      characterClass: "wizard",
    });
    const host = document.createElement("div");
    document.body.append(host);
    const panel = new PlayersPanel(host, session);
    panel.show();

    const button = host.querySelector("[data-player-identifier]");
    expect(button instanceof HTMLButtonElement).toBe(true);
    if ((button instanceof HTMLButtonElement) === false) {
      return;
    }
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    const player = session.players()[0];
    expect(player === undefined).toBe(false);
    if (player === undefined) {
      return;
    }
    const openButton = host.querySelector("[data-player-identifier]");
    expect(openButton?.textContent).toBe("Wizard");
    const details = host.querySelector("[data-player-details]");
    const text = details?.textContent;
    expect(text === null || text === undefined).toBe(false);
    if (text === null || text === undefined) {
      return;
    }
    expect(details?.querySelector(".players-panel-class") === null).toBe(true);
    expect(text.includes("Wizard")).toBe(false);
    expect(text.includes(`Gold ${player.treasure.goldTotal()}`)).toBe(true);
    expect(text.includes("No treasure yet")).toBe(true);
  });
});

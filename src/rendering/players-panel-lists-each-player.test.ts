import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { dungeonLayout } from "../board/dungeon-layout.ts";
import { DungeonSession } from "../dungeon-session.ts";
import { heroPiece } from "../pieces/hero-piece.ts";
import { PlayersPanel } from "./players-panel.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("players panel", () => {
  it("lists each player in the session", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const host = document.createElement("div");
    document.body.append(host);
    const panel = new PlayersPanel(host, session);
    panel.show();

    const players = session.players();
    const buttons = host.querySelectorAll("[data-player-identifier]");
    expect(players.length > 0).toBe(true);
    expect(buttons.length).toBe(players.length);
    for (const player of players) {
      const button = host.querySelector(
        `[data-player-identifier="${player.identifier}"]`,
      );
      expect(button instanceof HTMLButtonElement).toBe(true);
    }
    const heading = host.querySelector(".players-panel-heading");
    expect(heading?.textContent).toBe("Players");
  });
});

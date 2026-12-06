import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { dungeonLayout } from "../board/dungeon-layout.ts";
import { DungeonSession } from "../dungeon-session.ts";
import { heroPiece } from "../pieces/hero-piece.ts";
import { PlayersPanel } from "./players-panel.ts";

afterEach(() => {
  document.body.replaceChildren();
});

function playerButton(host: HTMLElement): HTMLButtonElement | undefined {
  const button = host.querySelector("[data-player-identifier]");
  if ((button instanceof HTMLButtonElement) === false) {
    return undefined;
  }
  return button;
}

describe("players panel", () => {
  it("closes that player's details when the player is clicked again", () => {
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
    const host = document.createElement("div");
    document.body.append(host);
    const panel = new PlayersPanel(host, session);
    panel.show();

    const first = playerButton(host);
    expect(first === undefined).toBe(false);
    if (first === undefined) {
      return;
    }
    first.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(host.querySelector("[data-player-details]") instanceof HTMLElement).toBe(
      true,
    );

    const second = playerButton(host);
    expect(second === undefined).toBe(false);
    if (second === undefined) {
      return;
    }
    second.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(host.querySelector("[data-player-details]") === null).toBe(true);
    expect(playerButton(host) === undefined).toBe(false);
  });
});

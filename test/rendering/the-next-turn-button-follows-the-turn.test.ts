import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { EndTurn } from "../../src/commands/end-turn.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { mountTurnPanel } from "../../src/rendering/turn-panel.ts";

afterEach(() => {
  document.body.replaceChildren();
});

function mountedPanel(): { app: HTMLElement; session: DungeonSession } {
  const app = document.createElement("div");
  document.body.append(app);
  const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece);
  mountTurnPanel(app, session);
  return { app, session };
}

describe("the next turn button", () => {
  it("shows after the turn ends and hides when the next turn begins", () => {
    const mounted = mountedPanel();
    const app = mounted.app;
    const session = mounted.session;
    expect(app.querySelector("[data-begin-next-turn]") === null).toBe(true);

    const gameContext = session.gameContext;
    const endTurnCommand = new EndTurn(gameContext);
    endTurnCommand.call();

    const button = app.querySelector("[data-begin-next-turn]");
    expect(button instanceof HTMLButtonElement).toBe(true);
    if ((button instanceof HTMLButtonElement) === false) {
      return;
    }
    expect(button.textContent).toBe("Next turn");

    button.click();

    expect(app.querySelector("[data-begin-next-turn]") === null).toBe(true);
  });
});

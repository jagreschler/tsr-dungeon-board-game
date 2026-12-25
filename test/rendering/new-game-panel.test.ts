import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { listen } from "../../src/events/listen.ts";
import { NewGameStarted } from "../../src/events/new-game-started.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { HERO_TREASURE_STORAGE_KEY } from "../../src/repositories/hero-treasure-repository.ts";
import { mountNewGamePanel } from "../../src/rendering/new-game-panel.ts";

afterEach(() => {
  document.body.replaceChildren();
});

function mountedPanel(): {
  app: HTMLElement;
  session: DungeonSession;
  store: MemoryStore;
} {
  const app = document.createElement("div");
  document.body.append(app);
  const store = new MemoryStore();
  store.setItem(
    HERO_TREASURE_STORAGE_KEY,
    JSON.stringify({ cards: [{ name: "Sack of Gold", gold: 250 }] }),
  );
  const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
    heroTreasureStore: store,
    savedGameStore: store,
  });
  mountNewGamePanel(app, session);
  return { app, session, store };
}

describe("the new game panel", () => {
  it("asks before erasing, and Keep playing leaves the save", () => {
    const mounted = mountedPanel();
    const app = mounted.app;
    const store = mounted.store;
    const newGame = app.querySelector("[data-new-game]");
    expect(newGame instanceof HTMLButtonElement).toBe(true);
    if ((newGame instanceof HTMLButtonElement) === false) {
      return;
    }
    expect(newGame.textContent).toBe("New game");

    newGame.click();

    const panelText = app.textContent;
    expect(panelText === null).toBe(false);
    if (panelText === null) {
      return;
    }
    expect(
      panelText.includes("Start a new game? This erases your saved game."),
    ).toBe(true);
    expect(store.getItem(HERO_TREASURE_STORAGE_KEY) === null).toBe(false);
    const keepPlaying = app.querySelector("[data-cancel-new-game]");
    expect(keepPlaying instanceof HTMLButtonElement).toBe(true);
    if ((keepPlaying instanceof HTMLButtonElement) === false) {
      return;
    }
    expect(keepPlaying.textContent).toBe("Keep playing");
    expect(document.activeElement).toBe(keepPlaying);

    keepPlaying.click();

    const restored = app.querySelector("[data-new-game]");
    expect(restored instanceof HTMLButtonElement).toBe(true);
    expect(document.activeElement).toBe(restored);
    expect(store.getItem(HERO_TREASURE_STORAGE_KEY) === null).toBe(false);
  });

  it("publishes NewGameStarted once when Start over is clicked", () => {
    const mounted = mountedPanel();
    const app = mounted.app;
    const session = mounted.session;
    const eventBus = session.gameContext.eventBus;
    let started = 0;
    listen(eventBus, NewGameStarted, () => {
      started += 1;
    });
    const newGame = app.querySelector("[data-new-game]");
    expect(newGame instanceof HTMLButtonElement).toBe(true);
    if ((newGame instanceof HTMLButtonElement) === false) {
      return;
    }
    newGame.click();
    const startOver = app.querySelector("[data-confirm-new-game]");
    expect(startOver instanceof HTMLButtonElement).toBe(true);
    if ((startOver instanceof HTMLButtonElement) === false) {
      return;
    }
    expect(startOver.textContent).toBe("Start over");
    startOver.click();

    expect(started).toBe(1);
  });
});

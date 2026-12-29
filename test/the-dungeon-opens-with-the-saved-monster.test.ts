import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../src/catalogs/dungeon-layout.ts";
import { DebugMode } from "../src/debug-tools/debug-mode.ts";
import { openDungeon } from "../src/open-dungeon.ts";
import { MONSTER_IN_PLAY_STORAGE_KEY } from "../src/repositories/monster-in-play-repository.ts";
import { TURN_STORAGE_KEY } from "../src/repositories/turn-repository.ts";
import { drawPlayOverlay } from "./support/draw-play-overlay.ts";
import { reachableMonsterRoom } from "./support/reachable-monster-room.ts";

afterEach(() => {
  window.localStorage.clear();
  document.body.replaceChildren();
});

function openAndDraw(): ReturnType<typeof openDungeon> {
  const debugMode = new DebugMode("");
  const session = openDungeon(debugMode);
  const gameContext = session.gameContext;
  const monsterDecks = gameContext.monsterDecks;
  const monsterDeck = monsterDecks[1];
  const svg = drawPlayOverlay(
    session,
    dungeonBoard,
    dungeonLayout,
    monsterDeck,
  );
  document.body.append(svg);
  return session;
}

function savedMonsterName(): string {
  const raw = window.localStorage.getItem(MONSTER_IN_PLAY_STORAGE_KEY);
  expect(raw === null).toBe(false);
  if (raw === null) {
    return "";
  }
  const saved = JSON.parse(raw) as {
    monster: { monsterName: string } | null;
  };
  expect(saved.monster === null).toBe(false);
  if (saved.monster === null) {
    return "";
  }
  return saved.monster.monsterName;
}

describe("the dungeon", () => {
  it("shows the saved monster card after a refresh, blocking the board with no clip", () => {
    window.localStorage.clear();
    const first = openAndDraw();
    const roomIdentifier = reachableMonsterRoom();
    first.moveTo(roomIdentifier);
    const monsterName = savedMonsterName();
    expect(monsterName === "").toBe(false);

    document.body.replaceChildren();
    openAndDraw();

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay instanceof HTMLElement).toBe(true);
    if ((overlay instanceof HTMLElement) === false) {
      return;
    }
    expect(overlay.getAttribute("data-blocks-board")).toBe("true");
    expect(overlay.querySelector("video") === null).toBe(true);
    expect(overlay.textContent?.includes(monsterName)).toBe(true);
  });

  it("keeps the saved monster hidden after a refresh until the next turn", () => {
    window.localStorage.clear();
    const first = openAndDraw();
    const roomIdentifier = reachableMonsterRoom();
    first.moveTo(roomIdentifier);
    const monsterName = savedMonsterName();
    expect(monsterName === "").toBe(false);
    window.localStorage.setItem(
      TURN_STORAGE_KEY,
      JSON.stringify({
        ended: true,
        searchedForSecretDoors: false,
        secretDoorsFoundThisTurn: [],
      }),
    );

    document.body.replaceChildren();
    const reloaded = openAndDraw();
    expect(document.querySelector("[data-monster-card-overlay]") === null).toBe(
      true,
    );

    reloaded.beginNextTurn();

    const overlay = document.querySelector("[data-monster-card-overlay]");
    expect(overlay instanceof HTMLElement).toBe(true);
    if ((overlay instanceof HTMLElement) === false) {
      return;
    }
    expect(overlay.getAttribute("data-blocks-board")).toBe("false");
    expect(overlay.querySelector("video") === null).toBe(true);
    expect(overlay.textContent?.includes(monsterName)).toBe(true);
  });
});

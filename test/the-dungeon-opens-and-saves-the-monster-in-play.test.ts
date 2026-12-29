import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../src/catalogs/dungeon-layout.ts";
import { DebugMode } from "../src/debug-tools/debug-mode.ts";
import { openDungeon } from "../src/open-dungeon.ts";
import { MONSTER_IN_PLAY_STORAGE_KEY } from "../src/repositories/monster-in-play-repository.ts";
import { drawPlayOverlay } from "./support/draw-play-overlay.ts";
import { reachableMonsterRoom } from "./support/reachable-monster-room.ts";

afterEach(() => {
  window.localStorage.clear();
});

describe("the dungeon", () => {
  it("saves the monster when the hero enters a level 1 monster room", () => {
    window.localStorage.clear();
    const debugMode = new DebugMode("");
    const session = openDungeon(debugMode);
    const gameContext = session.gameContext;
    const monsterDecks = gameContext.monsterDecks;
    const monsterDeck = monsterDecks[1];
    drawPlayOverlay(session, dungeonBoard, dungeonLayout, monsterDeck);
    const roomIdentifier = reachableMonsterRoom();
    session.moveTo(roomIdentifier);

    const raw = window.localStorage.getItem(MONSTER_IN_PLAY_STORAGE_KEY);
    expect(raw === null).toBe(false);
    if (raw === null) {
      return;
    }
    const saved = JSON.parse(raw) as {
      monster: {
        monsterName: string;
        spaceIdentifier: string;
        mustFight: boolean;
      } | null;
    };
    expect(saved.monster === null).toBe(false);
    if (saved.monster === null) {
      return;
    }
    expect(saved.monster.spaceIdentifier).toBe(roomIdentifier);
    expect(saved.monster.mustFight).toBe(true);
    expect(saved.monster.monsterName === "").toBe(false);
  });
});

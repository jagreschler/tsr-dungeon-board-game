import { describe, expect, it } from "vitest";
import { FairDie } from "../../src/models/die.ts";
import { SavedMonsterInPlayQuery } from "../../src/queries/saved-monster-in-play-query.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import {
  MONSTER_IN_PLAY_STORAGE_KEY,
} from "../../src/repositories/monster-in-play-repository.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

const roomIdentifier = "gold-room";

function storesWithHeroIn(spaceIdentifier: string): {
  boardPositionStore: MemoryStore;
  monsterInPlayStore: MemoryStore;
} {
  const boardPositionStore = new MemoryStore();
  boardPositionStore.setItem(
    "board.positions",
    JSON.stringify({
      positions: { hero: spaceIdentifier },
    }),
  );
  const monsterInPlayStore = new MemoryStore();
  return { boardPositionStore, monsterInPlayStore };
}

describe("SavedMonsterInPlayQuery", () => {
  it("returns the saved monster when the hero stands in its space", () => {
    const stores = storesWithHeroIn(roomIdentifier);
    stores.monsterInPlayStore.setItem(
      MONSTER_IN_PLAY_STORAGE_KEY,
      JSON.stringify({
        monster: {
          monsterName: "Skeleton",
          spaceIdentifier: roomIdentifier,
          mustFight: true,
        },
      }),
    );
    const gameContext = buildGameContextForTest(new FairDie(), stores);
    const savedMonsterInPlayQuery = new SavedMonsterInPlayQuery(gameContext);
    const monsterInPlay = savedMonsterInPlayQuery.call();

    expect(monsterInPlay === undefined).toBe(false);
    if (monsterInPlay === undefined) {
      return;
    }
    expect(monsterInPlay.monsterName).toBe("Skeleton");
    expect(monsterInPlay.spaceIdentifier).toBe(roomIdentifier);
    expect(monsterInPlay.mustFight).toBe(true);
  });

  it("returns undefined when the hero stands in a different space", () => {
    const stores = storesWithHeroIn("silver-room");
    stores.monsterInPlayStore.setItem(
      MONSTER_IN_PLAY_STORAGE_KEY,
      JSON.stringify({
        monster: {
          monsterName: "Skeleton",
          spaceIdentifier: roomIdentifier,
          mustFight: true,
        },
      }),
    );
    const gameContext = buildGameContextForTest(new FairDie(), stores);
    const savedMonsterInPlayQuery = new SavedMonsterInPlayQuery(gameContext);

    expect(savedMonsterInPlayQuery.call()).toBe(undefined);
  });

  it("returns undefined when nothing is saved", () => {
    const stores = storesWithHeroIn(roomIdentifier);
    const gameContext = buildGameContextForTest(new FairDie(), stores);
    const savedMonsterInPlayQuery = new SavedMonsterInPlayQuery(gameContext);

    expect(savedMonsterInPlayQuery.call()).toBe(undefined);
  });

  it("returns undefined when the saved text is not JSON", () => {
    const stores = storesWithHeroIn(roomIdentifier);
    stores.monsterInPlayStore.setItem(MONSTER_IN_PLAY_STORAGE_KEY, "not-json");
    const gameContext = buildGameContextForTest(new FairDie(), stores);
    const savedMonsterInPlayQuery = new SavedMonsterInPlayQuery(gameContext);

    expect(savedMonsterInPlayQuery.call()).toBe(undefined);
  });

  it("returns undefined when mustFight is missing", () => {
    const stores = storesWithHeroIn(roomIdentifier);
    stores.monsterInPlayStore.setItem(
      MONSTER_IN_PLAY_STORAGE_KEY,
      JSON.stringify({
        monster: {
          monsterName: "Skeleton",
          spaceIdentifier: roomIdentifier,
        },
      }),
    );
    const gameContext = buildGameContextForTest(new FairDie(), stores);
    const savedMonsterInPlayQuery = new SavedMonsterInPlayQuery(gameContext);

    expect(savedMonsterInPlayQuery.call()).toBe(undefined);
  });
});

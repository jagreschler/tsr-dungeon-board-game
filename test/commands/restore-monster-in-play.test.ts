import { describe, expect, it } from "vitest";
import { RestoreMonsterInPlay } from "../../src/commands/restore-monster-in-play.ts";
import { listen } from "../../src/events/listen.ts";
import { MonsterCardReplayed } from "../../src/events/monster-card-replayed.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { MONSTER_IN_PLAY_STORAGE_KEY } from "../../src/repositories/monster-in-play-repository.ts";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import {
  buildGameContextForTest,
  monsterDecksWithLevel1,
} from "../support/build-game-context-for-test.ts";

const roomIdentifier = "room-level-01-caramel-06";

function contextWithSavedMonster(mustFight: boolean, monsterDeck: Deck<string>) {
  const boardPositionStore = new MemoryStore();
  boardPositionStore.setItem(
    "board.positions",
    JSON.stringify({
      positions: { hero: roomIdentifier },
    }),
  );
  const monsterInPlayStore = new MemoryStore();
  monsterInPlayStore.setItem(
    MONSTER_IN_PLAY_STORAGE_KEY,
    JSON.stringify({
      monster: {
        monsterName: "Skeleton",
        spaceIdentifier: roomIdentifier,
        mustFight,
      },
    }),
  );
  return buildGameContextForTest(new FairDie(), {
    board: dungeonBoard,
    boardPositionStore,
    monsterInPlayStore,
    monsterDecks: monsterDecksWithLevel1(monsterDeck),
  });
}

describe("RestoreMonsterInPlay", () => {
  it("leaves the monster unrestored when that card is not in the deck", () => {
    const deck = new Deck(["Goblins"]);
    const gameContext = contextWithSavedMonster(false, deck);
    const eventBus = gameContext.eventBus;
    const replayed: string[] = [];
    listen(eventBus, MonsterCardReplayed, (event) => {
      replayed.push(event.monsterName);
    });
    const restoreMonsterInPlayCommand = new RestoreMonsterInPlay(gameContext);
    restoreMonsterInPlayCommand.call();

    expect(gameContext.monsterInPlay).toBe(undefined);
    expect(replayed).toEqual([]);
    expect(deck.draw()).toBe("Goblins");
  });

  it("takes the saved card out of the deck and replays it with mustFight false", () => {
    const deck = new Deck(["Skeleton", "Goblins"]);
    const gameContext = contextWithSavedMonster(false, deck);
    const eventBus = gameContext.eventBus;
    const replayed: { monsterName: string; mustFight: boolean }[] = [];
    listen(eventBus, MonsterCardReplayed, (event) => {
      replayed.push({
        monsterName: event.monsterName,
        mustFight: event.mustFight,
      });
    });
    const restoreMonsterInPlayCommand = new RestoreMonsterInPlay(gameContext);
    restoreMonsterInPlayCommand.call();

    expect(deck.draw()).toBe("Goblins");
    expect(deck.draw()).toBe(undefined);
    expect(gameContext.monsterInPlay === undefined).toBe(false);
    if (gameContext.monsterInPlay === undefined) {
      return;
    }
    expect(gameContext.monsterInPlay.monsterName).toBe("Skeleton");
    expect(gameContext.monsterInPlay.mustFight).toBe(false);
    expect(replayed).toEqual([{ monsterName: "Skeleton", mustFight: false }]);
  });
});

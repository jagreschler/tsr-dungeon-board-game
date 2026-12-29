import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { MonsterCardDealer } from "../../src/event-handlers/monster-card-dealer.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { RoomEntered } from "../../src/events/room-entered.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import {
  buildGameContextForTest,
  monsterDecksWithLevel1,
} from "../support/build-game-context-for-test.ts";

const level1Room = "room-level-01-caramel-06";

describe("a monster card from a Level 1 room", () => {
  it("goes back into the Level 1 deck and leaves the Level 2 deck alone", () => {
    const level1Deck = new Deck(["Skeleton"]);
    const level2Deck = new Deck(["Evil Hero", "Ghouls"]);
    const monsterDecks = monsterDecksWithLevel1(level1Deck);
    monsterDecks[2] = level2Deck;
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
      monsterDecks,
    });
    const dealer = new MonsterCardDealer(gameContext);
    dealer.listenForRoomEntered("monster");
    dealer.listenForMonsterKilled();
    const eventBus = gameContext.eventBus;
    const roomEntered = new RoomEntered("monster", level1Room);
    eventBus.publish(roomEntered);
    const killed = new MonsterKilled("Skeleton", level1Room, 8, 4);
    eventBus.publish(killed);

    expect(level1Deck.availableCards()).toEqual(["Skeleton"]);
    expect(level2Deck.availableCards()).toEqual(["Evil Hero", "Ghouls"]);
  });
});

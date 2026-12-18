import { describe, expect, it } from "vitest";
import type { RoomType } from "../../src/board/room-type.ts";
import { RoomEntered } from "../../src/events/room-entered.ts";
import { TurnBegan } from "../../src/events/turn-began.ts";
import { Deck } from "../../src/models/deck.ts";
import {
  EVENT_MONSTER_CARD_DRAWN,
  MonsterCardDrawn,
} from "../../src/events/monster-card-drawn.ts";
import {
  EVENT_MONSTER_CARD_REPLAYED,
  MonsterCardReplayed,
} from "../../src/events/monster-card-replayed.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { MonsterCardDealer } from "../../src/cards/monster-card-dealer.ts";

function enterRoom(
  session: EventTarget,
  roomType: RoomType,
  spaceIdentifier: string,
): void {
  session.dispatchEvent(new RoomEntered(roomType, spaceIdentifier));
}

describe("MonsterCardDealer", () => {
  it("draws the top card after a matching RoomEntered", () => {
    const deck = new Deck(["Skeleton", "Goblins"]);
    const gameContext = buildGameContextForTest();
    const dealer = new MonsterCardDealer(gameContext, deck);
    const session = new EventTarget();
    const drawn: string[] = [];
    dealer.listenForRoomEntered(session, "monster");
    const eventBus = gameContext.eventBus;
    eventBus.addEventListener(EVENT_MONSTER_CARD_DRAWN, (event) => {
      if ((event instanceof MonsterCardDrawn) === false) {
        return;
      }
      drawn.push(event.monsterName);
    });

    enterRoom(session, "monster", "gold-room");

    expect(drawn).toEqual(["Skeleton"]);
    const card = dealer.cardInPlay();
    expect(card?.spaceIdentifier).toBe("gold-room");
  });

  it("does not draw when the room type does not match", () => {
    const deck = new Deck(["Skeleton", "Goblins"]);
    const gameContext = buildGameContextForTest();
    const dealer = new MonsterCardDealer(gameContext, deck);
    const session = new EventTarget();
    const drawn: string[] = [];
    dealer.listenForRoomEntered(session, "monster");
    const eventBus = gameContext.eventBus;
    eventBus.addEventListener(EVENT_MONSTER_CARD_DRAWN, (event) => {
      if ((event instanceof MonsterCardDrawn) === false) {
        return;
      }
      drawn.push(event.monsterName);
    });

    enterRoom(session, "chamber", "gold-room");

    expect(drawn).toEqual([]);
    expect(deck.draw()).toBe("Skeleton");
  });

  it("replays the card in play on the next turn without drawing again", () => {
    const deck = new Deck(["Skeleton", "Goblins"]);
    const gameContext = buildGameContextForTest();
    const dealer = new MonsterCardDealer(gameContext, deck);
    const session = new EventTarget();
    const drawn: string[] = [];
    const replayed: string[] = [];
    dealer.listenForRoomEntered(session, "monster");
    dealer.listenForTurnBegan(session);
    const eventBus = gameContext.eventBus;
    eventBus.addEventListener(EVENT_MONSTER_CARD_DRAWN, (event) => {
      if ((event instanceof MonsterCardDrawn) === false) {
        return;
      }
      drawn.push(event.monsterName);
    });
    eventBus.addEventListener(EVENT_MONSTER_CARD_REPLAYED, (event) => {
      if ((event instanceof MonsterCardReplayed) === false) {
        return;
      }
      replayed.push(event.monsterName);
    });

    enterRoom(session, "monster", "gold-room");
    session.dispatchEvent(new TurnBegan());

    expect(drawn).toEqual(["Skeleton"]);
    expect(replayed).toEqual(["Skeleton"]);
    expect(deck.draw()).toBe("Goblins");
  });

  it("puts the card back on the deck when that monster is killed", () => {
    const deck = new Deck(["Skeleton", "Goblins"]);
    const gameContext = buildGameContextForTest();
    const dealer = new MonsterCardDealer(gameContext, deck);
    const session = new EventTarget();
    dealer.listenForRoomEntered(session, "monster");
    dealer.listenForMonsterKilled();
    const room = "gold-room";

    session.dispatchEvent(new RoomEntered("monster", room));
    const killed = new MonsterKilled("Skeleton", room, 8, 4);
    const eventBus = gameContext.eventBus;
    eventBus.publish(killed);

    expect(dealer.cardInPlay() === undefined).toBe(true);
    expect(deck.draw()).toBe("Goblins");
    expect(deck.draw()).toBe("Skeleton");
  });
});

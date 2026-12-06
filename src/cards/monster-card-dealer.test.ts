import { describe, expect, it } from "vitest";
import type { RoomType } from "../board/room-type.ts";
import {
  EVENT_ROOM_ENTERED,
  type RoomEnteredDetail,
} from "../events/room-entered.ts";
import { EVENT_TURN_BEGAN } from "../events/turn.ts";
import { Deck } from "./deck.ts";
import {
  EVENT_MONSTER_CARD_DRAWN,
  EVENT_MONSTER_CARD_REPLAYED,
} from "../events/monster-card.ts";
import { MonsterCardDealer } from "./monster-card-dealer.ts";

function enterRoom(
  session: EventTarget,
  roomType: RoomType,
  spaceIdentifier: string,
): void {
  const detail: RoomEnteredDetail = { roomType, spaceIdentifier };
  session.dispatchEvent(
    new CustomEvent<RoomEnteredDetail>(EVENT_ROOM_ENTERED, { detail }),
  );
}

describe("MonsterCardDealer", () => {
  it("draws the top card after a matching RoomEntered", () => {
    const deck = new Deck(["Skeleton", "Goblins"]);
    const dealer = new MonsterCardDealer(deck);
    const session = new EventTarget();
    const drawn: string[] = [];
    dealer.listenForRoomEntered(session, "monster");
    dealer.addEventListener(EVENT_MONSTER_CARD_DRAWN, (event) => {
      if (event instanceof CustomEvent) {
        drawn.push(event.detail.monsterName);
      }
    });

    enterRoom(session, "monster", "gold-room");

    expect(drawn).toEqual(["Skeleton"]);
    const card = dealer.cardInPlay();
    expect(card?.spaceIdentifier).toBe("gold-room");
  });

  it("does not draw when the room type does not match", () => {
    const deck = new Deck(["Skeleton", "Goblins"]);
    const dealer = new MonsterCardDealer(deck);
    const session = new EventTarget();
    const drawn: string[] = [];
    dealer.listenForRoomEntered(session, "monster");
    dealer.addEventListener(EVENT_MONSTER_CARD_DRAWN, (event) => {
      if (event instanceof CustomEvent) {
        drawn.push(event.detail.monsterName);
      }
    });

    enterRoom(session, "chamber", "gold-room");

    expect(drawn).toEqual([]);
    expect(deck.draw()).toBe("Skeleton");
  });

  it("replays the card in play on the next turn without drawing again", () => {
    const deck = new Deck(["Skeleton", "Goblins"]);
    const dealer = new MonsterCardDealer(deck);
    const session = new EventTarget();
    const drawn: string[] = [];
    const replayed: string[] = [];
    dealer.listenForRoomEntered(session, "monster");
    dealer.listenForTurnBegan(session);
    dealer.addEventListener(EVENT_MONSTER_CARD_DRAWN, (event) => {
      if (event instanceof CustomEvent) {
        drawn.push(event.detail.monsterName);
      }
    });
    dealer.addEventListener(EVENT_MONSTER_CARD_REPLAYED, (event) => {
      if (event instanceof CustomEvent) {
        replayed.push(event.detail.monsterName);
      }
    });

    enterRoom(session, "monster", "gold-room");
    session.dispatchEvent(new CustomEvent(EVENT_TURN_BEGAN));

    expect(drawn).toEqual(["Skeleton"]);
    expect(replayed).toEqual(["Skeleton"]);
    expect(deck.draw()).toBe("Goblins");
  });
});

import { describe, expect, it } from "vitest";
import type { Board } from "../board/board.ts";
import { createRoom } from "../board/space.ts";
import type { TreasureDecks } from "../catalogs/treasure-decks.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { buildGameContextForTest } from "../test-support/build-game-context-for-test.ts";
import { Deck } from "../models/deck.ts";
import { DroppedTreasure } from "../models/dropped-treasure.ts";
import { HeroTreasure } from "../models/hero-treasure.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import {
  EVENT_TREASURE_FOUND,
  TreasureFound,
} from "../events/treasure-found.ts";
import { TreasureCardDealer } from "./treasure-card-dealer.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  TreasureReclaimed,
} from "../events/treasure-reclaimed.ts";

const roomIdentifier = "green-room";

describe("treasure events", () => {
  it("publishes the dropped cards back, then the newly drawn card", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const kept = { name: "Silver Ring", gold: 2000 };
    const drawn = { name: "Silver Cup", gold: 1000 };
    const hero = new HeroTreasure();
    hero.receive(kept);
    const droppedContext = buildGameContextForTest();
    const dropped = new DroppedTreasure(droppedContext);
    dropped.place(roomIdentifier, [cheap, low]);
    const level2 = new Deck<TreasureCard>([drawn]);
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: empty,
      2: level2,
      3: empty,
      4: empty,
      5: empty,
      6: empty,
    };
    const board: Board = {
      spaces: [createRoom(roomIdentifier, 2)],
      connections: [],
    };
    const gameContext = buildGameContextForTest();
    const dealer = new TreasureCardDealer(gameContext, board, decks, hero, dropped);
    const order: string[] = [];
    const reclaimedNames: string[] = [];
    let reclaimedGold = 0;
    let foundName = "";
    dealer.addEventListener(EVENT_TREASURE_RECLAIMED, (event) => {
      order.push(EVENT_TREASURE_RECLAIMED);
      if ((event instanceof TreasureReclaimed) === false) {
        return;
      }
      reclaimedGold = event.goldTotal;
      for (const card of event.cards) {
        reclaimedNames.push(card.name);
      }
    });
    dealer.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      order.push(EVENT_TREASURE_FOUND);
      if ((event instanceof TreasureFound) === false) {
        return;
      }
      foundName = event.name;
    });
    dealer.listenForMonsterKilled();
    const killed = new MonsterKilled("Goblins", roomIdentifier, 8, 4);
    const eventBus = gameContext.eventBus;
    eventBus.publish(killed);

    expect(order).toEqual([EVENT_TREASURE_RECLAIMED, EVENT_TREASURE_FOUND]);
    expect(reclaimedNames).toEqual([cheap.name, low.name]);
    expect(reclaimedNames.includes(drawn.name)).toBe(false);
    expect(reclaimedGold).toBe(kept.gold + cheap.gold + low.gold);
    expect(foundName).toBe(drawn.name);
  });
});

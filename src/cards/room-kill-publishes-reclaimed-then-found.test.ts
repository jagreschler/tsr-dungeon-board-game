import { describe, expect, it } from "vitest";
import type { Board } from "../board/board.ts";
import { createRoom } from "../board/space.ts";
import { EVENT_MONSTER_KILLED, type MonsterFightDetail } from "../events/monster-fight-detail.ts";
import { Deck } from "./deck.ts";
import { DroppedTreasure } from "./dropped-treasure.ts";
import { HeroTreasure } from "./hero-treasure.ts";
import type { TreasureCard } from "./treasure-card.ts";
import { EVENT_TREASURE_FOUND } from "../events/treasure-found-detail.ts";
import { TreasureCardDealer } from "./treasure-card-dealer.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  treasureReclaimedDetail,
} from "../events/treasure-reclaimed.ts";
import { treasureFoundDetail } from "../events/treasure-found-detail.ts";
import type { TreasureDecks } from "./treasure-decks.ts";

const roomIdentifier = "green-room";

describe("treasure events", () => {
  it("publishes the dropped cards back, then the newly drawn card", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const kept = { name: "Silver Ring", gold: 2000 };
    const drawn = { name: "Silver Cup", gold: 1000 };
    const hero = new HeroTreasure();
    hero.receive(kept);
    const dropped = new DroppedTreasure();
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
    const dealer = new TreasureCardDealer(board, decks, hero, dropped);
    const order: string[] = [];
    const reclaimedNames: string[] = [];
    let reclaimedGold = 0;
    let foundName = "";
    dealer.addEventListener(EVENT_TREASURE_RECLAIMED, (event) => {
      order.push(EVENT_TREASURE_RECLAIMED);
      const detail = treasureReclaimedDetail(event);
      if (detail === undefined) {
        return;
      }
      reclaimedGold = detail.goldTotal;
      for (const card of detail.cards) {
        reclaimedNames.push(card.name);
      }
    });
    dealer.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      order.push(EVENT_TREASURE_FOUND);
      const detail = treasureFoundDetail(event);
      if (detail === undefined) {
        return;
      }
      foundName = detail.name;
    });
    const fight = new EventTarget();
    dealer.listenForMonsterKilled(fight);
    const kill: MonsterFightDetail = {
      monsterName: "Goblins",
      spaceIdentifier: roomIdentifier,
      total: 8,
      numberToBeat: 4,
    };
    fight.dispatchEvent(
      new CustomEvent<MonsterFightDetail>(EVENT_MONSTER_KILLED, { detail: kill }),
    );

    expect(order).toEqual([EVENT_TREASURE_RECLAIMED, EVENT_TREASURE_FOUND]);
    expect(reclaimedNames).toEqual([cheap.name, low.name]);
    expect(reclaimedNames.includes(drawn.name)).toBe(false);
    expect(reclaimedGold).toBe(kept.gold + cheap.gold + low.gold);
    expect(foundName).toBe(drawn.name);
  });
});

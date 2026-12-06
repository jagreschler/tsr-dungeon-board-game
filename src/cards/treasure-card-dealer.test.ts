import { describe, expect, it } from "vitest";
import type { Board } from "../board/board.ts";
import { createRoom, createSpace } from "../board/space.ts";
import { EVENT_MONSTER_KILLED, type MonsterFightDetail } from "../events/monster-fight-detail.ts";
import { Deck } from "./deck.ts";
import { DroppedTreasure } from "./dropped-treasure.ts";
import { HeroTreasure } from "./hero-treasure.ts";
import type { TreasureCard } from "./treasure-card.ts";
import { TreasureCardDealer } from "./treasure-card-dealer.ts";
import { EVENT_TREASURE_FOUND } from "../events/treasure-found-detail.ts";
import { treasureFoundDetail } from "../events/treasure-found-detail.ts";
import type { TreasureDecks } from "./treasure-decks.ts";

const roomIdentifier = "green-room";
const chamberIdentifier = "deep-chamber";

function board(): Board {
  return {
    spaces: [
      createRoom(roomIdentifier, 2),
      createSpace(chamberIdentifier, "chamber"),
    ],
    connections: [],
  };
}

function orderedDecks(): {
  level1: Deck<TreasureCard>;
  level2: Deck<TreasureCard>;
  decks: TreasureDecks;
} {
  const level1 = new Deck<TreasureCard>([{ name: "Magic Sword", gold: 500 }]);
  const level2 = new Deck<TreasureCard>([
    { name: "Sack of Gold", gold: 750 },
    { name: "Silver Ring", gold: 2000 },
  ]);
  const empty = new Deck<TreasureCard>([]);
  const decks: TreasureDecks = {
    1: level1,
    2: level2,
    3: empty,
    4: empty,
    5: empty,
    6: empty,
  };
  return { level1, level2, decks };
}

function kill(fight: EventTarget, spaceIdentifier: string): void {
  const detail: MonsterFightDetail = {
    monsterName: "Goblins",
    spaceIdentifier,
    total: 8,
    numberToBeat: 4,
  };
  const event = new CustomEvent<MonsterFightDetail>(EVENT_MONSTER_KILLED, {
    detail,
  });
  fight.dispatchEvent(event);
}

describe("TreasureCardDealer", () => {
  it("gives the hero a card from that room's level and adds its gold", () => {
    const ordered = orderedDecks();
    const hero = new HeroTreasure();
    const dealer = new TreasureCardDealer(
      board(),
      ordered.decks,
      hero,
      new DroppedTreasure(),
    );
    const fight = new EventTarget();
    const foundNames: string[] = [];
    dealer.listenForMonsterKilled(fight);
    dealer.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      const detail = treasureFoundDetail(event);
      if (detail === undefined) {
        return;
      }
      foundNames.push(detail.name);
    });

    kill(fight, roomIdentifier);

    const held = hero.heldCards();
    const card = held[0];
    const untouched = ordered.level1.draw();
    expect(held.length).toBe(1);
    expect(card === undefined).toBe(false);
    if (card !== undefined) {
      expect(card.name).toBe("Sack of Gold");
      expect(card.gold).toBe(750);
    }
    expect(hero.goldTotal()).toBe(750);
    expect(foundNames).toEqual(["Sack of Gold"]);
    expect(untouched === undefined).toBe(false);
    if (untouched !== undefined) {
      expect(untouched.name).toBe("Magic Sword");
    }
  });

  it("gives nothing when the kill is in a chamber", () => {
    const ordered = orderedDecks();
    const hero = new HeroTreasure();
    const dealer = new TreasureCardDealer(
      board(),
      ordered.decks,
      hero,
      new DroppedTreasure(),
    );
    const fight = new EventTarget();
    const foundNames: string[] = [];
    dealer.listenForMonsterKilled(fight);
    dealer.addEventListener(EVENT_TREASURE_FOUND, (event) => {
      const detail = treasureFoundDetail(event);
      if (detail === undefined) {
        return;
      }
      foundNames.push(detail.name);
    });

    kill(fight, chamberIdentifier);

    const remaining = ordered.level2.draw();
    const held = hero.heldCards();
    expect(held.length).toBe(0);
    expect(hero.goldTotal()).toBe(0);
    expect(foundNames.length).toBe(0);
    expect(remaining === undefined).toBe(false);
    if (remaining !== undefined) {
      expect(remaining.name).toBe("Sack of Gold");
    }
  });

  it("takes each drawn card out of that level's deck", () => {
    const ordered = orderedDecks();
    const hero = new HeroTreasure();
    const dealer = new TreasureCardDealer(
      board(),
      ordered.decks,
      hero,
      new DroppedTreasure(),
    );
    const fight = new EventTarget();
    dealer.listenForMonsterKilled(fight);

    kill(fight, roomIdentifier);
    kill(fight, roomIdentifier);

    const held = hero.heldCards();
    const first = held[0];
    const second = held[1];
    expect(held.length).toBe(2);
    expect(first === undefined).toBe(false);
    expect(second === undefined).toBe(false);
    if (first !== undefined) {
      expect(first.name).toBe("Sack of Gold");
    }
    if (second !== undefined) {
      expect(second.name).toBe("Silver Ring");
    }
    expect(hero.goldTotal()).toBe(2750);
    expect(ordered.level2.draw()).toBe(undefined);
  });
});

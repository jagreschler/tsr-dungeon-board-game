import { describe, expect, it } from "vitest";
import type { Board } from "../board/board.ts";
import { createRoom, createSpace } from "../board/space.ts";
import { ClearedRooms } from "../combat/cleared-rooms.ts";
import { MonsterAttackAftermath } from "../combat/monster-attack-aftermath.ts";
import {
  EVENT_MONSTER_ATTACKED,
  type MonsterAttackDetail,
} from "../events/monster-attack-detail.ts";
import { MONSTER_ATTACK_LIGHT_WOUND } from "../combat/monster-attack-result.ts";
import { EVENT_MONSTER_KILLED, type MonsterFightDetail } from "../events/monster-fight-detail.ts";
import { PlayerSecretDoors } from "../secret-doors/player-secret-doors.ts";
import { Turn } from "../turns/turn.ts";
import { Deck } from "./deck.ts";
import { DroppedTreasure } from "./dropped-treasure.ts";
import { HeroTreasure } from "./hero-treasure.ts";
import type { TreasureCard } from "./treasure-card.ts";
import { TreasureCardDealer } from "./treasure-card-dealer.ts";
import type { TreasureDecks } from "./treasure-decks.ts";

const chamberIdentifier = "deep-chamber";

function board(): Board {
  return {
    spaces: [
      createRoom("green-room", 2),
      createSpace(chamberIdentifier, "chamber"),
    ],
    connections: [],
  };
}

function holds(hero: HeroTreasure, card: TreasureCard): boolean {
  const held = hero.heldCards();
  for (const candidate of held) {
    if (candidate === card) {
      return true;
    }
  }
  return false;
}

describe("dropped treasure in a chamber", () => {
  it("comes back on a chamber kill without a treasure draw", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const rich = { name: "Silver Ring", gold: 2000 };
    const stillInDeck = { name: "Silver Cup", gold: 1000 };
    const hero = new HeroTreasure();
    hero.receive(rich);
    hero.receive(cheap);
    hero.receive(low);
    const goldBefore = hero.goldTotal();
    const dropped = new DroppedTreasure();
    const events = new EventTarget();
    const aftermath = new MonsterAttackAftermath({
      board: board(),
      secretDoors: PlayerSecretDoors.open("hero"),
      turn: new Turn(events),
      clearedRooms: new ClearedRooms(),
      heroSpaceIdentifier: () => chamberIdentifier,
      moveHero: () => {},
      heroTreasure: hero,
      droppedTreasure: dropped,
      events,
    });
    aftermath.listen();
    const attack: MonsterAttackDetail = {
      monsterName: "Goblins",
      spaceIdentifier: chamberIdentifier,
      heroTotal: 2,
      total: 5,
      result: MONSTER_ATTACK_LIGHT_WOUND,
    };
    events.dispatchEvent(
      new CustomEvent<MonsterAttackDetail>(EVENT_MONSTER_ATTACKED, {
        detail: attack,
      }),
    );

    const afterDrop = hero.heldCards();
    expect(afterDrop.length).toBe(2);
    expect(holds(hero, cheap)).toBe(false);
    expect(hero.goldTotal()).toBe(goldBefore);

    const level2 = new Deck<TreasureCard>([stillInDeck]);
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: empty,
      2: level2,
      3: empty,
      4: empty,
      5: empty,
      6: empty,
    };
    const dealer = new TreasureCardDealer(board(), decks, hero, dropped);
    const fight = new EventTarget();
    dealer.listenForMonsterKilled(fight);
    const kill: MonsterFightDetail = {
      monsterName: "Goblins",
      spaceIdentifier: chamberIdentifier,
      total: 8,
      numberToBeat: 4,
    };
    fight.dispatchEvent(
      new CustomEvent<MonsterFightDetail>(EVENT_MONSTER_KILLED, {
        detail: kill,
      }),
    );

    const held = hero.heldCards();
    expect(held.length).toBe(3);
    expect(holds(hero, cheap)).toBe(true);
    expect(holds(hero, stillInDeck)).toBe(false);
    expect(hero.goldTotal()).toBe(goldBefore);
    expect(level2.draw()).toBe(stillInDeck);
  });
});

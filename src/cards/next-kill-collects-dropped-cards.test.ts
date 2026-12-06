import { describe, expect, it } from "vitest";
import type { Board } from "../board/board.ts";
import { createRoom } from "../board/space.ts";
import { ClearedRooms } from "../combat/cleared-rooms.ts";
import { MonsterAttackAftermath } from "../combat/monster-attack-aftermath.ts";
import { MonsterAttacked } from "../events/monster-attacked.ts";
import { MONSTER_ATTACK_LIGHT_WOUND } from "../combat/monster-attack-result.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { Turn } from "../turns/turn.ts";
import { Deck } from "./deck.ts";
import { DroppedTreasure } from "./dropped-treasure.ts";
import { HeroTreasure } from "./hero-treasure.ts";
import type { TreasureCard } from "./treasure-card.ts";
import { TreasureCardDealer } from "./treasure-card-dealer.ts";
import type { TreasureDecks } from "./treasure-decks.ts";

const roomIdentifier = "green-room";

function board(): Board {
  return {
    spaces: [createRoom(roomIdentifier, 2)],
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

describe("dropped treasure", () => {
  it("comes back with the next room kill, plus that room's draw", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const rich = { name: "Silver Ring", gold: 2000 };
    const drawn = { name: "Silver Cup", gold: 1000 };
    const leftInDeck = { name: "Gold Ring", gold: 3000 };
    const hero = new HeroTreasure();
    hero.receive(low);
    hero.receive(cheap);
    hero.receive(rich);
    const goldBefore = hero.goldTotal();
    const heldBefore = hero.heldCards();
    const countBefore = heldBefore.length;
    const dropped = new DroppedTreasure();
    const events = new EventTarget();
    const aftermath = new MonsterAttackAftermath({
      board: board(),
      secretDoors: SecretDoorDiscoveries.open("hero"),
      turn: new Turn(events),
      clearedRooms: new ClearedRooms(),
      heroSpaceIdentifier: () => roomIdentifier,
      moveHero: () => {},
      heroTreasure: hero,
      droppedTreasure: dropped,
      events,
    });
    aftermath.listenForMonsterAttacked();
    events.dispatchEvent(
      new MonsterAttacked(
        "Goblins",
        roomIdentifier,
        2,
        5,
        MONSTER_ATTACK_LIGHT_WOUND,
      ),
    );

    const afterDrop = hero.heldCards();
    expect(afterDrop.length).toBe(countBefore - 1);
    expect(holds(hero, cheap)).toBe(false);

    const level2 = new Deck<TreasureCard>([drawn, leftInDeck]);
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
    fight.dispatchEvent(new MonsterKilled("Goblins", roomIdentifier, 8, 4));

    const afterKill = hero.heldCards();
    expect(afterKill.length).toBe(countBefore + 1);
    expect(holds(hero, cheap)).toBe(true);
    expect(holds(hero, drawn)).toBe(true);
    expect(holds(hero, leftInDeck)).toBe(false);
    expect(hero.goldTotal()).toBe(goldBefore + drawn.gold);
    expect(level2.draw()).toBe(leftInDeck);
  });
});

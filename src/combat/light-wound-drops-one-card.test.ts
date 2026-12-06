import { describe, expect, it } from "vitest";
import type { Board } from "../board/board.ts";
import { createRoom } from "../board/space.ts";
import { DroppedTreasure } from "../cards/dropped-treasure.ts";
import { HeroTreasure } from "../cards/hero-treasure.ts";
import type { TreasureCard } from "../cards/treasure-card.ts";
import { PlayerSecretDoors } from "../secret-doors/player-secret-doors.ts";
import { Turn } from "../turns/turn.ts";
import { ClearedRooms } from "./cleared-rooms.ts";
import { MonsterAttackAftermath } from "./monster-attack-aftermath.ts";
import {
  EVENT_MONSTER_ATTACKED,
  type MonsterAttackDetail,
} from "../events/monster-attack-detail.ts";
import { MONSTER_ATTACK_LIGHT_WOUND } from "./monster-attack-result.ts";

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

describe("light wound", () => {
  it("drops one card, the cheapest", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const rich = { name: "Silver Ring", gold: 2000 };
    const hero = new HeroTreasure();
    hero.receive(rich);
    hero.receive(cheap);
    hero.receive(low);
    const events = new EventTarget();
    const aftermath = new MonsterAttackAftermath({
      board: board(),
      secretDoors: PlayerSecretDoors.open("hero"),
      turn: new Turn(events),
      clearedRooms: new ClearedRooms(),
      heroSpaceIdentifier: () => roomIdentifier,
      moveHero: () => {},
      heroTreasure: hero,
      droppedTreasure: new DroppedTreasure(),
      events,
    });
    aftermath.listen();

    const detail: MonsterAttackDetail = {
      monsterName: "Goblins",
      spaceIdentifier: roomIdentifier,
      heroTotal: 2,
      total: 5,
      result: MONSTER_ATTACK_LIGHT_WOUND,
    };
    events.dispatchEvent(
      new CustomEvent<MonsterAttackDetail>(EVENT_MONSTER_ATTACKED, {
        detail,
      }),
    );

    const held = hero.heldCards();
    expect(held).toEqual([rich, low]);
    expect(held.length).toBe(2);
    expect(holds(hero, cheap)).toBe(false);
    expect(holds(hero, low)).toBe(true);
    expect(holds(hero, rich)).toBe(true);
    expect(hero.goldTotal()).toBe(low.gold + rich.gold);
  });
});

import { describe, expect, it } from "vitest";
import { DroppedTreasure } from "../../src/models/dropped-treasure.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import { TreasureDrop } from "../../src/combat/treasure-drop.ts";
import { MemoryClearedRoomStore } from "../../src/test-support/cleared-room-reload-fixture.ts";
import {
  roomIdentifier,
  treasureHeldAfterNextKill,
} from "../../src/test-support/dropped-treasure-fixture.ts";

describe("dropped treasure", () => {
  it("is collected by the next kill after a reload", () => {
    const store = new MemoryClearedRoomStore();
    const cheap = { name: "Secret Door Card", gold: 0 };
    const rich = { name: "Silver Ring", gold: 2000 };
    const hero = new HeroTreasure();
    hero.receive(cheap);
    hero.receive(rich);
    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, {
      droppedTreasureStore: store,
    });
    const dropped = new DroppedTreasure(gameContext);
    const drop = new TreasureDrop(hero, dropped, new EventTarget());
    drop.apply("one", roomIdentifier);

    const reloaded = new DroppedTreasure(gameContext);
    const heldTreasure = treasureHeldAfterNextKill(reloaded);
    const held = heldTreasure.heldCards();

    expect(held.length).toBe(1);
    expect(heldTreasure.goldTotal()).toBe(cheap.gold);
  });
});

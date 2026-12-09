import { describe, expect, it } from "vitest";
import { ReclaimDroppedTreasureListener } from "../../src/event-handlers/reclaim-dropped-treasure-listener.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";

describe("a killed monster", () => {
  it("returns the cards dropped in that space", () => {
    const card = { name: "Sack of Gold", gold: 250 };
    const hero = new HeroTreasure();
    const gameContext = buildGameContextForTest(new FairDie(), {
      heroTreasure: hero,
    });
    const dropped = gameContext.droppedTreasure;
    dropped.dropTreasure(roomIdentifier, [card]);
    const eventBus = gameContext.eventBus;
    const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
      gameContext,
    );
    reclaimDroppedTreasureListener.listenForMonsterKilled();
    const killed = new MonsterKilled("Goblins", roomIdentifier, 8, 4);
    eventBus.publish(killed);

    const held = hero.heldCards();
    expect(held.length).toBe(1);
    expect(hero.goldTotal()).toBe(card.gold);
  });
});

import { describe, expect, it } from "vitest";
import { ReclaimDroppedTreasure } from "../../src/commands/reclaim-dropped-treasure.ts";
import { listen } from "../../src/events/listen.ts";
import { TreasureReclaimed } from "../../src/events/treasure-reclaimed.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";

describe("reclaiming dropped cards", () => {
  it("gives them to the hero and publishes TreasureReclaimed", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const hero = new HeroTreasure();
    const gameContext = buildGameContextForTest(new FairDie(), {
      heroTreasure: hero,
    });
    const dropped = gameContext.droppedTreasure;
    dropped.dropTreasure(roomIdentifier, [cheap, low]);
    const eventBus = gameContext.eventBus;
    const published: string[] = [];
    listen(eventBus, TreasureReclaimed, (event) => {
      for (const card of event.cards) {
        published.push(card.name);
      }
    });
    const reclaimDroppedTreasureCommand = new ReclaimDroppedTreasure(
      gameContext,
    );
    reclaimDroppedTreasureCommand.execute(roomIdentifier);

    const held = hero.heldCards();
    expect(held.length).toBe(2);
    expect(published).toEqual([cheap.name, low.name]);
    expect(hero.goldTotal()).toBe(cheap.gold + low.gold);
  });
});

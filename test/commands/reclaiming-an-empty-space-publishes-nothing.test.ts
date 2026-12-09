import { describe, expect, it } from "vitest";
import { ReclaimDroppedTreasure } from "../../src/commands/reclaim-dropped-treasure.ts";
import { listen } from "../../src/events/listen.ts";
import {
  EVENT_TREASURE_RECLAIMED,
  TreasureReclaimed,
} from "../../src/events/treasure-reclaimed.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("reclaiming an empty space", () => {
  it("publishes nothing", () => {
    const hero = new HeroTreasure();
    const gameContext = buildGameContextForTest(new FairDie(), {
      heroTreasure: hero,
    });
    const eventBus = gameContext.eventBus;
    const published: string[] = [];
    listen(eventBus, TreasureReclaimed, () => {
      published.push(EVENT_TREASURE_RECLAIMED);
    });
    const reclaimDroppedTreasureCommand = new ReclaimDroppedTreasure(
      gameContext,
    );
    reclaimDroppedTreasureCommand.execute("green-room");

    const held = hero.heldCards();
    expect(held.length).toBe(0);
    expect(published.length).toBe(0);
  });
});

import { describe, expect, it } from "vitest";
import { DroppedTreasure } from "../../src/models/dropped-treasure.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { TreasureDrop } from "../../src/commands/treasure-drop.ts";
import { TreasureDropListener } from "../../src/event-handlers/treasure-drop-listener.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

const roomIdentifier = "green-room";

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
    const gameContext = buildGameContextForTest();
    const eventBus = gameContext.eventBus;
    const droppedTreasureStore = gameContext.droppedTreasureStore;
    const dropped = new DroppedTreasure(droppedTreasureStore);
    const treasureDrop = new TreasureDrop(hero, dropped, eventBus);
    const listener = new TreasureDropListener(treasureDrop, eventBus);
    listener.listenForHeroHarmEvents();

    const wound = new HeroLightlyWounded("Goblins", roomIdentifier, 2, 5);
    eventBus.publish(wound);

    const held = hero.heldCards();
    expect(held).toEqual([rich, low]);
    expect(held.length).toBe(2);
    expect(holds(hero, cheap)).toBe(false);
    expect(holds(hero, low)).toBe(true);
    expect(holds(hero, rich)).toBe(true);
    expect(hero.goldTotal()).toBe(low.gold + rich.gold);
  });
});

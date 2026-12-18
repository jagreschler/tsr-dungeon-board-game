import { describe, expect, it } from "vitest";
import { DroppedTreasure } from "../../src/models/dropped-treasure.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { TreasureDrop } from "../../src/commands/treasure-drop.ts";
import { TreasureDropListener } from "../../src/event-handlers/treasure-drop-listener.ts";
import { HeroSeriouslyWounded } from "../../src/events/hero-seriously-wounded.ts";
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

describe("serious wound", () => {
  it("drops half the cards, rounded up, cheapest first", () => {
    const cheap = { name: "Secret Door Card", gold: 0 };
    const low = { name: "Sack of Gold", gold: 250 };
    const rich = { name: "Silver Ring", gold: 2000 };
    const hero = new HeroTreasure();
    hero.receive(low);
    hero.receive(rich);
    hero.receive(cheap);
    const gameContext = buildGameContextForTest();
    const eventBus = gameContext.eventBus;
    const droppedTreasureStore = gameContext.droppedTreasureStore;
    const dropped = new DroppedTreasure(droppedTreasureStore);
    const treasureDrop = new TreasureDrop(hero, dropped, eventBus);
    const listener = new TreasureDropListener(treasureDrop, eventBus);
    listener.listenForHeroHarmEvents();

    const wound = new HeroSeriouslyWounded("Goblins", roomIdentifier, 2, 3);
    eventBus.publish(wound);

    const held = hero.heldCards();
    expect(held.length).toBe(1);
    expect(holds(hero, rich)).toBe(true);
    expect(holds(hero, cheap)).toBe(false);
    expect(holds(hero, low)).toBe(false);
    expect(hero.goldTotal()).toBe(rich.gold);
  });
});

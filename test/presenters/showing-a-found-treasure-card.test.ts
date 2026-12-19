import { afterEach, describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { createRoom } from "../../src/factories/space-factory.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { DiscoverNewTreasureListener } from "../../src/event-handlers/discover-new-treasure-listener.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { HeroGoldTotal } from "../../src/rendering/hero-gold-total.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { TreasureCardOverlay } from "../../src/rendering/treasure-card-overlay.ts";
import { TreasureCardPresenter } from "../../src/presenters/treasure-card-presenter.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("showing a found treasure card", () => {
  it("shows that card's picture and the hero's gold", () => {
    const board: Board = {
      spaces: [createRoom("green-room", 2)],
      connections: [],
    };
    const level2 = new Deck<TreasureCard>([{ name: "Sack of Gold", gold: 750 }]);
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: empty,
      2: level2,
      3: empty,
      4: empty,
      5: empty,
      6: empty,
    };
    const hero = new HeroTreasure();
    const gameContext = buildGameContextForTest(new FairDie(), {
      board,
      treasureDecks: decks,
      heroTreasure: hero,
    });
    const eventBus = gameContext.eventBus;
    const overlay = new TreasureCardOverlay(document.body);
    const presenter = new TreasureCardPresenter(overlay);
    presenter.listenForTreasureFound(eventBus);
    const goldTotal = new HeroGoldTotal(document.body);
    goldTotal.show(hero.goldTotal());
    goldTotal.listenForTreasureFound(eventBus);
    const discoverNewTreasureListener = new DiscoverNewTreasureListener(
      gameContext,
    );
    discoverNewTreasureListener.listenForMonsterKilled();
    const killed = new MonsterKilled("Goblins", "green-room", 8, 4);
    eventBus.publish(killed);

    const card = document.querySelector("[data-treasure-card]");
    expect(card instanceof HTMLElement).toBe(true);
    if ((card instanceof HTMLElement) === false) {
      return;
    }
    expect(card.getAttribute("data-card-style")).toBe("gold");
    const image = card.querySelector("img");
    expect(image instanceof HTMLImageElement).toBe(true);
    if ((image instanceof HTMLImageElement) === false) {
      return;
    }
    const src = image.getAttribute("src");
    expect(src === null).toBe(false);
    if (src !== null) {
      expect(src.includes("cards/sack-of-gold.jpg")).toBe(true);
    }
    const total = document.querySelector("[data-hero-gold]");
    expect(total instanceof HTMLElement).toBe(true);
    if ((total instanceof HTMLElement) === false) {
      return;
    }
    const text = total.textContent;
    expect(text === null).toBe(false);
    if (text !== null) {
      expect(text.includes("750")).toBe(true);
    }
    const caption = card.textContent;
    expect(caption === null).toBe(false);
    if (caption !== null) {
      expect(caption.includes("Sack of Gold")).toBe(true);
    }
  });
});

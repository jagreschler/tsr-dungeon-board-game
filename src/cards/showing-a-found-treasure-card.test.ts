import { afterEach, describe, expect, it } from "vitest";
import type { Board } from "../board/board.ts";
import { createRoom } from "../board/space.ts";
import type { TreasureDecks } from "../catalogs/treasure-decks.ts";
import { DiscoverNewTreasureListener } from "../event-handlers/discover-new-treasure-listener.ts";
import { MonsterKilled } from "../events/monster-killed.ts";
import { Deck } from "../models/deck.ts";
import { HeroTreasure } from "../models/hero-treasure.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import { HeroGoldTotal } from "../rendering/hero-gold-total.ts";
import { FairDie } from "../secret-doors/die.ts";
import { buildGameContextForTest } from "../test-support/build-game-context-for-test.ts";
import { TreasureCardOverlay } from "./treasure-card-overlay.ts";
import { TreasureCardPresenter } from "./treasure-card-presenter.ts";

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

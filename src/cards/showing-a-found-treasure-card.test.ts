import { afterEach, describe, expect, it } from "vitest";
import type { Board } from "../board/board.ts";
import { createRoom } from "../board/space.ts";
import { EVENT_MONSTER_KILLED, type MonsterFightDetail } from "../events/monster-fight-detail.ts";
import { HeroGoldTotal } from "../rendering/hero-gold-total.ts";
import { Deck } from "./deck.ts";
import { DroppedTreasure } from "./dropped-treasure.ts";
import { HeroTreasure } from "./hero-treasure.ts";
import type { TreasureCard } from "./treasure-card.ts";
import { TreasureCardDealer } from "./treasure-card-dealer.ts";
import { TreasureCardOverlay } from "./treasure-card-overlay.ts";
import { TreasureCardPresenter } from "./treasure-card-presenter.ts";
import type { TreasureDecks } from "./treasure-decks.ts";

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
    const dealer = new TreasureCardDealer(
      board,
      decks,
      hero,
      new DroppedTreasure(),
    );
    const overlay = new TreasureCardOverlay(document.body);
    const presenter = new TreasureCardPresenter(overlay);
    presenter.listenForTreasureFound(dealer);
    const goldTotal = new HeroGoldTotal(document.body);
    goldTotal.show(hero.goldTotal());
    goldTotal.listenForTreasureFound(dealer);
    const fight = new EventTarget();
    dealer.listenForMonsterKilled(fight);

    const detail: MonsterFightDetail = {
      monsterName: "Goblins",
      spaceIdentifier: "green-room",
      total: 8,
      numberToBeat: 4,
    };
    const killed = new CustomEvent<MonsterFightDetail>(EVENT_MONSTER_KILLED, {
      detail,
    });
    fight.dispatchEvent(killed);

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

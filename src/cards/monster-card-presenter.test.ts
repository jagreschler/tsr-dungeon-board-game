import { afterEach, describe, expect, it } from "vitest";
import {
  EVENT_MONSTER_CARD_DRAWN,
  EVENT_MONSTER_CARD_REPLAYED,
} from "../events/monster-card.ts";
import { MonsterCardOverlay } from "./monster-card-overlay.ts";
import { MonsterCardPresenter } from "./monster-card-presenter.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("MonsterCardPresenter", () => {
  it("shows the overlay after MonsterCardDrawn", () => {
    const overlay = new MonsterCardOverlay(document.body);
    const presenter = new MonsterCardPresenter(overlay);
    const dealer = new EventTarget();
    presenter.listenForMonsterCardDrawn(dealer);

    dealer.dispatchEvent(
      new CustomEvent(EVENT_MONSTER_CARD_DRAWN, {
        detail: { monsterName: "Skeleton" },
      }),
    );

    const card = document.querySelector("[data-monster-card]");
    expect(card?.querySelector("img")?.getAttribute("src") ?? "").toContain(
      "cards/skeleton.jpg",
    );
    expect(document.body.textContent?.includes("Skeleton")).toBe(true);
    expect(
      document
        .querySelector("[data-monster-card-overlay]")
        ?.getAttribute("data-blocks-board"),
    ).toBe("true");
  });

  it("shows the card again without the clip or a blocked board", () => {
    const overlay = new MonsterCardOverlay(document.body);
    const presenter = new MonsterCardPresenter(overlay);
    const dealer = new EventTarget();
    presenter.listenForMonsterCardReplayed(dealer);

    dealer.dispatchEvent(
      new CustomEvent(EVENT_MONSTER_CARD_REPLAYED, {
        detail: { monsterName: "Skeleton" },
      }),
    );

    const cardOverlay = document.querySelector("[data-monster-card-overlay]");
    expect(cardOverlay?.querySelector("video") === null).toBe(true);
    expect(cardOverlay?.querySelector("[data-skip-clip]") === null).toBe(true);
    expect(cardOverlay?.getAttribute("data-blocks-board")).toBe("false");
    expect(cardOverlay?.textContent?.includes("Skeleton")).toBe(true);
    expect(
      cardOverlay?.querySelector("[data-card-step]")?.hasAttribute("hidden"),
    ).toBe(false);
  });
});

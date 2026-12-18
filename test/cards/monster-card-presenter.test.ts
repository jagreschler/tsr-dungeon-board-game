import { afterEach, describe, expect, it } from "vitest";
import { MonsterCardDrawn } from "../../src/events/monster-card-drawn.ts";
import { MonsterCardReplayed } from "../../src/events/monster-card-replayed.ts";
import { MonsterCardOverlay } from "../../src/cards/monster-card-overlay.ts";
import { MonsterCardPresenter } from "../../src/cards/monster-card-presenter.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("MonsterCardPresenter", () => {
  it("shows the overlay after MonsterCardDrawn", () => {
    const overlay = new MonsterCardOverlay(document.body);
    const presenter = new MonsterCardPresenter(overlay);
    const dealer = new EventTarget();
    presenter.listenForMonsterCardDrawn(dealer);

    dealer.dispatchEvent(new MonsterCardDrawn("Skeleton"));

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

    dealer.dispatchEvent(new MonsterCardReplayed("Skeleton"));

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

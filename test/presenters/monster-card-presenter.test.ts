import { afterEach, describe, expect, it } from "vitest";
import { EventBus } from "../../src/events/event-bus.ts";
import { MonsterCardDrawn } from "../../src/events/monster-card-drawn.ts";
import { MonsterCardReplayed } from "../../src/events/monster-card-replayed.ts";
import { MonsterCardOverlay } from "../../src/rendering/monster-card-overlay.ts";
import { MonsterCardPresenter } from "../../src/presenters/monster-card-presenter.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("MonsterCardPresenter", () => {
  it("shows the overlay after MonsterCardDrawn", () => {
    const eventBus = new EventBus();
    const overlay = new MonsterCardOverlay(document.body, eventBus);
    const presenter = new MonsterCardPresenter(overlay);
    presenter.listenForMonsterCardDrawn(eventBus);

    const drawn = new MonsterCardDrawn("Skeleton");
    eventBus.publish(drawn);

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
    const eventBus = new EventBus();
    const overlay = new MonsterCardOverlay(document.body, eventBus);
    const presenter = new MonsterCardPresenter(overlay);
    presenter.listenForMonsterCardReplayed(eventBus);

    const replayed = new MonsterCardReplayed("Skeleton", false);
    eventBus.publish(replayed);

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

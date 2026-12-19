import { afterEach, describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { createRoom } from "../../src/factories/space-factory.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { ReclaimDroppedTreasureListener } from "../../src/event-handlers/reclaim-dropped-treasure-listener.ts";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie } from "../../src/models/die.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { TreasureCardOverlay } from "../../src/rendering/treasure-card-overlay.ts";
import { TreasureCardPresenter } from "../../src/presenters/treasure-card-presenter.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("showing reclaimed cards", () => {
  it("lists the cards the hero picked back up", () => {
    const roomIdentifier = "green-room";
    const droppedCard = { name: "Sack of Gold", gold: 250 };
    const board: Board = {
      spaces: [createRoom(roomIdentifier, 2)],
      connections: [],
    };
    const empty = new Deck<TreasureCard>([]);
    const decks: TreasureDecks = {
      1: empty,
      2: empty,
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
    const dropped = gameContext.droppedTreasure;
    dropped.place(roomIdentifier, [droppedCard]);
    const eventBus = gameContext.eventBus;
    const overlay = new TreasureCardOverlay(document.body);
    const presenter = new TreasureCardPresenter(overlay);
    presenter.listenForTreasureReclaimed(eventBus);
    const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
      gameContext,
    );
    reclaimDroppedTreasureListener.listenForMonsterKilled();
    const killed = new MonsterKilled("Goblins", roomIdentifier, 8, 4);
    eventBus.publish(killed);

    const notice = document.querySelector("[data-treasure-reclaimed]");
    expect(notice instanceof HTMLElement).toBe(true);
    if ((notice instanceof HTMLElement) === false) {
      return;
    }
    const text = notice.textContent;
    expect(text === null).toBe(false);
    if (text !== null) {
      expect(text.includes(droppedCard.name)).toBe(true);
    }
  });
});

import { describe, expect, it } from "vitest";
import { FairDie } from "../../src/models/die.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { TreasureInPlayQuery } from "../../src/queries/treasure-in-play-query.ts";
import { DroppedTreasure } from "../../src/repositories/dropped-treasure.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";

const heldCard: TreasureCard = { name: "Magic Sword", gold: 500 };
const goldRoomCard: TreasureCard = { name: "Sack of Gold", gold: 250 };
const silverRoomCard: TreasureCard = { name: "Sack of Gold", gold: 1000 };

describe("TreasureInPlayQuery", () => {
  it("returns held cards and cards dropped in two rooms, and leaves the piles", () => {
    const heroTreasure = new HeroTreasure();
    heroTreasure.receive(heldCard);
    const droppedTreasure = new DroppedTreasure(new MemoryStore());
    droppedTreasure.place("gold-room", [goldRoomCard]);
    droppedTreasure.place("silver-room", [silverRoomCard]);
    const gameContext = buildGameContextForTest(new FairDie(), {
      heroTreasure,
      droppedTreasure,
    });
    const treasureInPlayQuery = new TreasureInPlayQuery(gameContext);
    const cards = treasureInPlayQuery.call();

    expect(cards).toEqual([heldCard, goldRoomCard, silverRoomCard]);
    expect(droppedTreasure.collect("gold-room")).toEqual([goldRoomCard]);
    expect(droppedTreasure.collect("silver-room")).toEqual([silverRoomCard]);
  });

  it("returns an empty list when nothing is held or dropped", () => {
    const gameContext = buildGameContextForTest();
    const treasureInPlayQuery = new TreasureInPlayQuery(gameContext);

    expect(treasureInPlayQuery.call()).toEqual([]);
  });
});

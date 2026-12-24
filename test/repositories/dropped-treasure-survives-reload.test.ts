import { describe, expect, it } from "vitest";
import { TreasureDrop } from "../../src/commands/treasure-drop.ts";
import { EventBus } from "../../src/events/event-bus.ts";
import { DroppedTreasure } from "../../src/repositories/dropped-treasure.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import { MemoryClearedRoomStore } from "../support/cleared-room-reload-fixture.ts";
import {
  roomIdentifier,
  treasureHeldAfterNextKill,
} from "../support/dropped-treasure-fixture.ts";

describe("dropped treasure", () => {
  it("is collected by the next kill after a reload", () => {
    const store = new MemoryClearedRoomStore();
    const cheap = { name: "Secret Door Card", gold: 0 };
    const rich = { name: "Silver Ring", gold: 2000 };
    const hero = new HeroTreasure();
    hero.receive(cheap);
    hero.receive(rich);
    const dropped = new DroppedTreasure(store);
    const eventBus = new EventBus();
    const treasureDropCommand = new TreasureDrop(hero, dropped, eventBus);
    treasureDropCommand.call("one", roomIdentifier);

    const reloaded = new DroppedTreasure(store);
    const heldTreasure = treasureHeldAfterNextKill(reloaded);
    const held = heldTreasure.heldCards();

    expect(held.length).toBe(1);
    expect(heldTreasure.goldTotal()).toBe(cheap.gold);
  });
});

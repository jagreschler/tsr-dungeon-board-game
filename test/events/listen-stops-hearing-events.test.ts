import { describe, expect, it } from "vitest";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { listen } from "../../src/events/listen.ts";

describe("listen", () => {
  it("does not hear an event after stop", () => {
    const fight = new EventTarget();
    const rooms: string[] = [];
    const stop = listen(fight, MonsterKilled, (event) => {
      rooms.push(event.spaceIdentifier);
    });
    const first = new MonsterKilled("Skeleton", "gold-room", 8, 4);
    const second = new MonsterKilled("Goblin", "hall", 3, 9);

    fight.dispatchEvent(first);
    stop();
    fight.dispatchEvent(second);

    expect(rooms).toEqual([first.spaceIdentifier]);
  });
});

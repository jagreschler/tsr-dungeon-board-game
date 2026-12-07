import { describe, expect, it } from "vitest";
import { MonsterKilled } from "../../src/events/monster-killed.ts";
import { listen } from "../../src/events/listen.ts";

describe("listen", () => {
  it("calls the handler with the killed monster's room", () => {
    const fight = new EventTarget();
    let room = "";
    listen(fight, MonsterKilled, (event) => {
      room = event.spaceIdentifier;
    });
    const killed = new MonsterKilled("Skeleton", "gold-room", 8, 4);

    fight.dispatchEvent(killed);

    expect(room).toBe(killed.spaceIdentifier);
  });
});

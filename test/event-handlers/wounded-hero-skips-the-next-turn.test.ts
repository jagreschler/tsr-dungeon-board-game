import { describe, expect, it } from "vitest";
import { SkippedTurnListener } from "../../src/event-handlers/skipped-turn-listener.ts";
import { listen } from "../../src/events/listen.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { TurnBegan } from "../../src/events/turn-began.ts";
import { Turn } from "../../src/turns/turn.ts";

describe("a wounded hero", () => {
  it("skips the next turn", () => {
    const events = new EventTarget();
    const turn = new Turn(events);
    let turnBegan = false;
    listen(events, TurnBegan, () => {
      turnBegan = true;
    });
    const listener = new SkippedTurnListener(turn, events);
    listener.listenForHeroLightlyWounded();

    events.dispatchEvent(new HeroLightlyWounded("monster", "room", 2, 5));
    turn.begin();

    expect(turn.hasEnded()).toBe(true);
    expect(turnBegan).toBe(false);
  });
});

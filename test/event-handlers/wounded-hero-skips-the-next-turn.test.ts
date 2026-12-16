import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { SkippedTurnListener } from "../../src/event-handlers/skipped-turn-listener.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { listen } from "../../src/events/listen.ts";
import { TurnBegan } from "../../src/events/turn-began.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("a wounded hero", () => {
  it("skips the next turn", () => {
    const gameContext = buildGameContextForTest();
    const events = gameContext.events;
    const eventBus = gameContext.eventBus;
    let turnBegan = false;
    listen(eventBus, TurnBegan, () => {
      turnBegan = true;
    });
    const listener = new SkippedTurnListener(gameContext);
    listener.listenForHeroLightlyWounded();

    events.dispatchEvent(new HeroLightlyWounded("monster", "room", 2, 5));
    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.call();

    const skipped = gameContext.turn;
    expect(skipped.ended).toBe(true);
    expect(turnBegan).toBe(false);
  });
});

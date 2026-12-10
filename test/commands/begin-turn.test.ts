import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { listen } from "../../src/events/listen.ts";
import { TurnBegan } from "../../src/events/turn-began.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("beginning a turn", () => {
  it("publishes TurnBegan and the turn is not ended", () => {
    const gameContext = buildGameContextForTest();
    const turn = gameContext.turn;
    turn.recordEnded();
    const eventBus = gameContext.eventBus;
    let began = false;
    listen(eventBus, TurnBegan, () => {
      began = true;
    });
    const beginTurnCommand = new BeginTurn(gameContext);

    beginTurnCommand.run();

    expect(began).toBe(true);
    expect(turn.hasEnded()).toBe(false);
  });

  it("uses up a skipped turn, stays ended, and publishes nothing", () => {
    const gameContext = buildGameContextForTest();
    const turn = gameContext.turn;
    turn.recordEnded();
    turn.skipNextTurn();
    const eventBus = gameContext.eventBus;
    let began = false;
    listen(eventBus, TurnBegan, () => {
      began = true;
    });
    const beginTurnCommand = new BeginTurn(gameContext);

    beginTurnCommand.run();

    expect(began).toBe(false);
    expect(turn.hasEnded()).toBe(true);

    beginTurnCommand.run();

    expect(began).toBe(true);
    expect(turn.hasEnded()).toBe(false);
  });
});

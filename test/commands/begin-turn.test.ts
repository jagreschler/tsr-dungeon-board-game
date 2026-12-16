import { describe, expect, it } from "vitest";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { listen } from "../../src/events/listen.ts";
import { TurnBegan } from "../../src/events/turn-began.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("beginning a turn", () => {
  it("publishes TurnBegan and the turn is not ended", () => {
    const gameContext = buildGameContextForTest();
    const turn = gameContext.turn;
    turn.ended = true;
    const eventBus = gameContext.eventBus;
    let began = false;
    listen(eventBus, TurnBegan, () => {
      began = true;
    });
    const beginTurnCommand = new BeginTurn(gameContext);

    beginTurnCommand.call();

    expect(began).toBe(true);
    const begun = gameContext.turn;
    expect(begun.ended).toBe(false);
  });

  it("uses up a skipped turn, stays ended, and publishes nothing", () => {
    const gameContext = buildGameContextForTest();
    const turn = gameContext.turn;
    const player = gameContext.player;
    turn.ended = true;
    player.turnsToSkip = 1;
    const eventBus = gameContext.eventBus;
    let began = false;
    listen(eventBus, TurnBegan, () => {
      began = true;
    });
    const beginTurnCommand = new BeginTurn(gameContext);

    beginTurnCommand.call();

    expect(began).toBe(false);
    const skipped = gameContext.turn;
    expect(skipped.ended).toBe(true);

    beginTurnCommand.call();

    expect(began).toBe(true);
    const begun = gameContext.turn;
    expect(begun.ended).toBe(false);
  });
});

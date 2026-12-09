import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { findSpace } from "../../src/board/find-space.ts";
import { SendHeroToStart } from "../../src/commands/send-hero-to-start.ts";
import { FairDie } from "../../src/secret-doors/die.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";

describe("sending a hero to Start", () => {
  it("moves the hero onto the start space", () => {
    const gameContext = buildGameContextForTest(new FairDie(), {
      board: dungeonBoard,
    });
    let destination = "";
    const sendHeroToStartCommand = new SendHeroToStart(gameContext);

    sendHeroToStartCommand.execute((spaceIdentifier) => {
      destination = spaceIdentifier;
    });

    const space = findSpace(dungeonBoard, destination);
    expect(space?.isStart).toBe(true);
  });
});

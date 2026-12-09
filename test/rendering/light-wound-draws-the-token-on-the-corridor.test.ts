import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { findSpace } from "../../src/board/find-space.ts";
import { prepareMissedFight } from "../../src/test-support/missed-fight-setup.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a light wound", () => {
  it("draws the token on the corridor", () => {
    const fight = prepareMissedFight(5);

    fight.roll();

    const play = fight.session.play();
    const landing = findSpace(dungeonBoard, play.piece.spaceIdentifier);
    const token = document.querySelector("[data-piece-kind='hero']");
    expect(landing?.kind).toBe("corridor");
    expect(token?.getAttribute("data-space-identifier")).toBe(
      play.piece.spaceIdentifier,
    );
  });
});

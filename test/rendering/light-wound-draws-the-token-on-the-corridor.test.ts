import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { prepareMissedFight } from "../support/missed-fight-setup.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a light wound", () => {
  it("draws the token on the corridor", () => {
    const fight = prepareMissedFight(5);

    fight.roll();

    const heroTurnState = fight.session.heroTurnState();
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const landing = spaceQuery.call(heroTurnState.piece.spaceIdentifier);
    const token = document.querySelector("[data-piece-kind='hero']");
    expect(landing?.kind).toBe("corridor");
    expect(token?.getAttribute("data-space-identifier")).toBe(
      heroTurnState.piece.spaceIdentifier,
    );
  });
});

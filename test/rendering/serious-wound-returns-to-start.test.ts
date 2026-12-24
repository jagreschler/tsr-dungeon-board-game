import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { EVENT_HERO_SERIOUSLY_WOUNDED } from "../../src/events/hero-seriously-wounded.ts";
import { prepareMissedFight } from "../support/missed-fight-setup.ts";
import { recordAttacks } from "../support/recorded-attacks.ts";

afterEach(() => {
  const freshBody = document.createElement("body");
  document.body.replaceWith(freshBody);
});

describe("a serious wound", () => {
  it("sends the hero to Start and keeps the secret doors it found", () => {
    const fight = prepareMissedFight(3, true);
    const knownBefore = fight.session.heroTurnState().foundSecretDoors.length;
    const eventBus = fight.session.gameContext.eventBus;
    const attacks = recordAttacks(eventBus);

    fight.roll();

    const heroTurnState = fight.session.heroTurnState();
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(heroTurnState.piece.spaceIdentifier);
    const result = document.querySelector("[data-fight-result]");
    const top = fight.deck.draw();
    const bottom = fight.deck.draw();
    expect(knownBefore > 0).toBe(true);
    expect(space?.isStart).toBe(true);
    expect(heroTurnState.foundSecretDoors.length).toBe(knownBefore);
    const resultText = result?.textContent ?? "";
    expect(resultText.includes("You missed")).toBe(true);
    expect(resultText.includes("Serious wound (3)")).toBe(true);
    expect(attacks).toEqual([
      { total: 3, eventName: EVENT_HERO_SERIOUSLY_WOUNDED },
    ]);
    expect(top).toBe(fight.names.next);
    expect(bottom).toBe(fight.names.fought);
  });
});

import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { SpacesAHeroCanMoveToQuery } from "../../src/queries/spaces-a-hero-can-move-to-query.ts";
import { EVENT_HERO_LIGHTLY_WOUNDED } from "../../src/events/hero-lightly-wounded.ts";
import { prepareMissedFight } from "../support/missed-fight-setup.ts";
import { recordAttacks } from "../support/recorded-attacks.ts";

afterEach(() => {
  const freshBody = document.createElement("body");
  document.body.replaceWith(freshBody);
});

describe("a light wound", () => {
  it.each([4, 5, 6])(
    "moves the hero to the nearest empty corridor and skips its next turn (%s)",
    (total) => {
      const fight = prepareMissedFight(total);
      const eventBus = fight.session.gameContext.eventBus;
      const attacks = recordAttacks(eventBus);

      fight.roll();

      const heroTurnState = fight.session.heroTurnState();
      const spaceQuery = new SpaceQuery(dungeonBoard);
      const landing = spaceQuery.call(heroTurnState.piece.spaceIdentifier);
      const result = document.querySelector("[data-fight-result]");
      expect(landing?.kind).toBe("corridor");
      const nearestCorridor = landingIsNearestEmptyCorridor(
        fight.roomIdentifier,
        heroTurnState.piece.spaceIdentifier,
      );
      expect(nearestCorridor).toBe(true);
      const resultText = result?.textContent ?? "";
      expect(resultText.includes("You missed")).toBe(true);
      expect(resultText.includes(`Light wound (${total})`)).toBe(true);
      expect(attacks).toEqual([
        { total, eventName: EVENT_HERO_LIGHTLY_WOUNDED },
      ]);
      expect(heroTurnState.turnHasEnded).toBe(true);

      fight.session.beginNextTurn();
      const skipped = fight.session.heroTurnState();
      expect(skipped.turnHasEnded).toBe(true);
      expect(skipped.spacesHeroCanMoveTo.size).toBe(0);
      expect(skipped.piece.spaceIdentifier).toBe(heroTurnState.piece.spaceIdentifier);

      fight.session.beginNextTurn();
      const resumed = fight.session.heroTurnState();
      expect(resumed.turnHasEnded).toBe(false);
      expect(resumed.spacesHeroCanMoveTo.size > 0).toBe(true);

      resumedMoveDrawsTheNextMonster(fight);
    },
  );
});

function landingIsNearestEmptyCorridor(
  roomIdentifier: string,
  landingIdentifier: string,
): boolean {
  const spacesAHeroCanMoveToQuery = new SpacesAHeroCanMoveToQuery(dungeonBoard);
  const steps = spacesAHeroCanMoveToQuery.call(roomIdentifier, [], [], []);
  const landingSteps = steps.get(landingIdentifier);
  if (landingSteps === undefined) {
    return false;
  }
  for (const [identifier, stepCount] of steps) {
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(identifier);
    if (space === undefined || space.kind !== "corridor") {
      continue;
    }
    if (stepCount < landingSteps) {
      return false;
    }
    if (stepCount === landingSteps && landingIdentifier > identifier) {
      return false;
    }
  }
  return true;
}

function resumedMoveDrawsTheNextMonster(fight: {
  session: { moveTo(spaceIdentifier: string): void };
  roomIdentifier: string;
  names: { fought: string; next: string };
}): void {
  fight.session.moveTo(fight.roomIdentifier);
  const drawn = document.querySelector("[data-monster-card-overlay]");
  const drawnText = drawn?.textContent ?? "";
  expect(drawnText.includes(fight.names.next)).toBe(true);
  expect(drawnText.includes(fight.names.fought)).toBe(false);
}

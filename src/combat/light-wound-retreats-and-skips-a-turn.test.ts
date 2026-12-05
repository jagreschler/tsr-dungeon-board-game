import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { findSpace } from "../board/find-space.ts";
import { listMoveStepCounts } from "../movement/list-spaces-a-hero-can-move-to.ts";
import { monsterAttackDetail } from "./monster-attack-detail.ts";
import { EVENT_MONSTER_ATTACKED } from "./monster-attack.ts";
import { MONSTER_ATTACK_LIGHT_WOUND } from "./monster-attack-result.ts";
import { prepareMissedFight } from "../test-support/missed-fight-setup.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a light wound", () => {
  it.each([4, 5, 6])(
    "moves the hero to the nearest empty corridor and skips its next turn (%s)",
    (total) => {
      const fight = prepareMissedFight(total);
      const attacks: { total: number; result: string }[] = [];
      fight.session.addEventListener(EVENT_MONSTER_ATTACKED, (event) => {
        const detail = monsterAttackDetail(event);
        if (detail !== undefined) {
          attacks.push({ total: detail.total, result: detail.result });
        }
      });

      fight.roll();

      const play = fight.session.play();
      const landing = findSpace(dungeonBoard, play.piece.spaceIdentifier);
      const result = document.querySelector("[data-fight-result]");
      expect(landing?.kind).toBe("corridor");
      const nearestCorridor = landingIsNearestEmptyCorridor(
        fight.roomIdentifier,
        play.piece.spaceIdentifier,
      );
      expect(nearestCorridor).toBe(true);
      const resultText = result?.textContent ?? "";
      expect(resultText.includes("You missed")).toBe(true);
      expect(resultText.includes(`Light wound (${total})`)).toBe(true);
      expect(attacks).toEqual([
        { total, result: MONSTER_ATTACK_LIGHT_WOUND },
      ]);
      expect(play.turnHasEnded).toBe(true);

      fight.session.beginNextTurn();
      const skipped = fight.session.play();
      expect(skipped.turnHasEnded).toBe(true);
      expect(skipped.stepCounts.size).toBe(0);
      expect(skipped.piece.spaceIdentifier).toBe(play.piece.spaceIdentifier);

      fight.session.beginNextTurn();
      const resumed = fight.session.play();
      expect(resumed.turnHasEnded).toBe(false);
      expect(resumed.stepCounts.size > 0).toBe(true);

      resumedMoveDrawsTheNextMonster(fight);
    },
  );
});

function landingIsNearestEmptyCorridor(
  roomIdentifier: string,
  landingIdentifier: string,
): boolean {
  const steps = listMoveStepCounts(dungeonBoard, roomIdentifier, [], [], []);
  const landingSteps = steps.get(landingIdentifier);
  if (landingSteps === undefined) {
    return false;
  }
  for (const [identifier, stepCount] of steps) {
    const space = findSpace(dungeonBoard, identifier);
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

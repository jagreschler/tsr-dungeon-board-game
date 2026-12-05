import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { findSpace } from "../board/find-space.ts";
import { heroPiece } from "../pieces/hero-piece.ts";
import { readPlayerSecretDoors } from "../secret-doors/found-secret-door-save.ts";
import { monsterAttackDetail } from "./monster-attack-detail.ts";
import { EVENT_MONSTER_ATTACKED } from "./monster-attack.ts";
import { MONSTER_ATTACK_KILLED } from "./monster-attack-result.ts";
import { prepareMissedFight } from "../test-support/missed-fight-setup.ts";

afterEach(() => {
  document.body.replaceChildren();
});

describe("a monster roll of 2", () => {
  it("sends the hero to Start and forgets every secret door it found", () => {
    const fight = prepareMissedFight(2, true);
    const knownBefore = fight.session.play().foundSecretDoors.length;
    const attacks: { total: number; result: string }[] = [];
    fight.session.addEventListener(EVENT_MONSTER_ATTACKED, (event) => {
      const detail = monsterAttackDetail(event);
      if (detail !== undefined) {
        attacks.push({ total: detail.total, result: detail.result });
      }
    });

    fight.roll();

    const play = fight.session.play();
    const space = findSpace(dungeonBoard, play.piece.spaceIdentifier);
    const result = document.querySelector("[data-fight-result]");
    expect(knownBefore > 0).toBe(true);
    expect(space?.isStart).toBe(true);
    expect(play.piece.identifier).toBe(heroPiece.identifier);
    expect(play.foundSecretDoors.length).toBe(0);
    const resultText = result?.textContent ?? "";
    expect(resultText.includes("You missed")).toBe(true);
    expect(resultText.includes("You were killed (2)")).toBe(true);
    expect(attacks).toEqual([{ total: 2, result: MONSTER_ATTACK_KILLED }]);
    expect(fight.doorStore === undefined).toBe(false);
    if (fight.doorStore === undefined) {
      return;
    }
    const saved = readPlayerSecretDoors(fight.doorStore, heroPiece.identifier);
    expect(saved.usable.length).toBe(0);
    expect(saved.foundThisTurn.length).toBe(0);

    fight.session.beginNextTurn();
    fight.session.moveTo(fight.roomIdentifier);
    const drawn = document.querySelector("[data-monster-card-overlay]");
    const drawnText = drawn?.textContent ?? "";
    expect(drawnText.includes(fight.names.next)).toBe(true);
    expect(drawnText.includes(fight.names.fought)).toBe(false);
  });
});

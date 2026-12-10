import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { Deck } from "../../src/models/deck.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../../src/test-support/draw-play-overlay.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import {
  attackFaces,
  missingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../../src/test-support/monster-fight-fixture.ts";

const characterClass: CharacterClass = "hero";
const goldRoom = "room-level-01-caramel-09";
const outsideRoom = "corridor-1196-1020";

afterEach(() => {
  document.body.replaceChildren();
});

function clickHighlight(svg: SVGSVGElement, spaceIdentifier: string): void {
  const highlight = svg.querySelector(
    `[data-move-highlight='${spaceIdentifier}']`,
  );
  highlight?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

describe("missing a monster", () => {
  it("leaves the room uncleared and keeps the same card in play", () => {
    const names = twoMonsterNames(characterClass);
    const deck = new Deck([names.fought, names.next]);
    const heroMiss = missingFaces(numberForClass(names.fought, characterClass));
    const monsterMiss = attackFaces(9);
    const die = new ScriptedDie([
      heroMiss[0],
      heroMiss[1],
      monsterMiss[0],
      monsterMiss[1],
    ]);
    const gameContext = buildGameContextForTest(die);
    const eventBus = gameContext.eventBus;
    const fight = new HeroAttackMonster(gameContext);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      monsterDeck: deck,
      characterClass,
      die,
      eventBus,
      fight,
    });
    const svg = drawPlayOverlay(
      session,
      dungeonBoard,
      dungeonLayout,
      deck,
      fight,
    );
    document.body.append(svg);

    clickHighlight(svg, goldRoom);
    document.querySelector("[data-skip-clip]")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );
    document.querySelector("[data-roll-attack]")?.dispatchEvent(
      new MouseEvent("click", { bubbles: true }),
    );

    const result = document.querySelector("[data-fight-result]");
    const resultText = result?.textContent ?? "";
    expect(resultText.includes("You missed")).toBe(true);
    expect(resultText.includes("The monster missed you")).toBe(true);
    expect(document.body.textContent?.includes(names.next)).toBe(false);

    session.beginNextTurn();
    const replay = document.querySelector("[data-monster-card-overlay]");
    const roll = replay?.querySelector("[data-roll-attack]");
    expect(replay?.getAttribute("data-blocks-board")).toBe("false");
    expect(replay?.querySelector("video") === null).toBe(true);
    expect(replay?.textContent?.includes(names.fought)).toBe(true);
    expect(replay?.textContent?.includes(names.next)).toBe(false);
    expect(roll?.textContent).toBe("Roll");
    if (roll instanceof HTMLButtonElement) {
      expect(roll.disabled).toBe(false);
    }

    const outside = svg.querySelector(
      `[data-move-highlight='${outsideRoom}']`,
    );
    outside?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    const back = svg.querySelector(`[data-move-highlight='${goldRoom}']`);
    back?.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    const drawnAgain = document.querySelector("[data-monster-card-overlay]");
    expect(drawnAgain?.textContent?.includes(names.next)).toBe(true);
    expect(drawnAgain?.textContent?.includes(names.fought)).toBe(false);
    expect(deck.draw()).toBe(names.fought);
  });
});

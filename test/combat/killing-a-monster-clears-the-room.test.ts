import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { Deck } from "../../src/models/deck.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import { drawPlayOverlay } from "../../src/test-support/draw-play-overlay.ts";
import { heroPiece } from "../../src/pieces/hero-piece.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import {
  meetingFaces,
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

function spaceOfHero(svg: SVGSVGElement): string | null {
  const token = svg.querySelector("[data-piece-kind='hero']");
  return token?.getAttribute("data-space-identifier") ?? null;
}

describe("killing a monster", () => {
  it("puts the card on the bottom, clears the room, and draws nothing on re-entry", () => {
    const names = twoMonsterNames(characterClass);
    const deck = new Deck([names.fought, names.next]);
    const die = new ScriptedDie(
      meetingFaces(numberForClass(names.fought, characterClass)),
    );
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
    const roll = document.querySelector("[data-roll-attack]");
    expect(roll?.textContent).toBe("Roll");
    expect(document.querySelector("[data-close-card]") === null).toBe(true);
    expect(result?.textContent?.startsWith("Killed")).toBe(true);
    const held = session.heroTreasure.heldCards();
    expect(held.length).toBe(1);
    expect(document.body.textContent?.includes(names.fought)).toBe(true);

    session.beginNextTurn();
    clickHighlight(svg, outsideRoom);
    expect(spaceOfHero(svg)).toBe(outsideRoom);
    clickHighlight(svg, goldRoom);

    expect(spaceOfHero(svg)).toBe(goldRoom);
    expect(document.querySelector("[data-monster-card-overlay]") === null).toBe(
      true,
    );
    expect(deck.draw()).toBe(names.next);
    expect(deck.draw()).toBe(names.fought);
  });
});

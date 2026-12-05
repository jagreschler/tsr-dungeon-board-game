import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { dungeonLayout } from "../board/dungeon-layout.ts";
import { MonsterDeck } from "../cards/monster-deck.ts";
import { MonsterFight } from "../combat/monster-fight.ts";
import { DungeonSession } from "../dungeon-session.ts";
import { drawPlayOverlay } from "../test-support/draw-play-overlay.ts";
import { heroPiece } from "../pieces/hero-piece.ts";
import type { CharacterClass } from "../secret-doors/character-class.ts";
import {
  meetingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../test-support/monster-fight-fixture.ts";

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
    const deck = new MonsterDeck([names.fought, names.next]);
    const die = new ScriptedDie(
      meetingFaces(numberForClass(names.fought, characterClass)),
    );
    const fight = new MonsterFight(characterClass, die);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      monsterDeck: deck,
      characterClass,
      die,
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
    expect(document.body.textContent?.includes(names.fought)).toBe(true);

    session.beginNextTurn();
    clickHighlight(svg, outsideRoom);
    expect(spaceOfHero(svg)).toBe(outsideRoom);
    clickHighlight(svg, goldRoom);

    expect(spaceOfHero(svg)).toBe(goldRoom);
    expect(document.querySelector("[data-monster-card-overlay]") === null).toBe(
      true,
    );
    expect(deck.takeTopCard()).toBe(names.next);
    expect(deck.takeTopCard()).toBe(names.fought);
  });
});

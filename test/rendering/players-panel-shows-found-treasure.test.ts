import { afterEach, describe, expect, it } from "vitest";
import type { Board } from "../../src/models/board.ts";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { dungeonLayout } from "../../src/catalogs/dungeon-layout.ts";
import { treasureCards } from "../../src/catalogs/treasure-cards.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import { Deck } from "../../src/models/deck.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import {
  buildGameContextForTest,
  monsterDecksWithLevel1,
} from "../support/build-game-context-for-test.ts";
import {
  meetingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../support/monster-fight-fixture.ts";
import { PlayersPanel } from "../../src/rendering/players-panel.ts";

const characterClass: CharacterClass = "hero";

afterEach(() => {
  document.body.replaceChildren();
});

function level1RoomIdentifier(board: Board): string {
  for (const space of board.spaces) {
    if (space.kind === "room" && space.level === 1) {
      return space.identifier;
    }
  }
  throw new Error("board has no level 1 room");
}

function orderedTreasureDecks(): TreasureDecks {
  const empty = new Deck<TreasureCard>([]);
  return {
    1: new Deck(treasureCards(1)),
    2: empty,
    3: empty,
    4: empty,
    5: empty,
    6: empty,
  };
}

describe("players panel", () => {
  it("shows the card after that player finds treasure", () => {
    const names = twoMonsterNames(characterClass);
    const numberToBeat = numberForClass(names.fought, characterClass);
    const die = new ScriptedDie(meetingFaces(numberToBeat));
    const gameContext = buildGameContextForTest(die);
    const eventBus = gameContext.eventBus;
    const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
      monsterDecks: monsterDecksWithLevel1(new Deck([names.fought])),
      characterClass,
      die,
      eventBus,
      treasureDecks: orderedTreasureDecks(),
    });
    const host = document.createElement("div");
    document.body.append(host);
    const panel = new PlayersPanel(host, session);
    panel.show();

    const button = host.querySelector("[data-player-identifier]");
    expect(button instanceof HTMLButtonElement).toBe(true);
    if ((button instanceof HTMLButtonElement) === false) {
      return;
    }
    button.dispatchEvent(new MouseEvent("click", { bubbles: true }));

    const sessionContext = session.gameContext;
    const heroAttackMonsterCommand = new HeroAttackMonster(sessionContext);
    heroAttackMonsterCommand.call({
      monsterName: names.fought,
      spaceIdentifier: level1RoomIdentifier(dungeonBoard),
      characterClass,
    });

    const card = session.heroTreasure.heldCards()[0];
    expect(card === undefined).toBe(false);
    if (card === undefined) {
      return;
    }
    const details = host.querySelector("[data-player-details]");
    expect(details instanceof HTMLElement).toBe(true);
    if ((details instanceof HTMLElement) === false) {
      return;
    }
    const text = details.textContent;
    expect(text === null).toBe(false);
    if (text === null) {
      return;
    }
    const nameLine = details.querySelector(".card-stats-name");
    const cardGold = details.querySelector(".players-panel-card-gold");
    expect(nameLine?.textContent).toBe(card.name);
    expect(cardGold?.textContent).toBe(`${card.gold} gold`);
    expect(text.includes(card.name)).toBe(true);
    expect(text.includes(`${card.gold} gold`)).toBe(true);
    expect(text.includes(`Gold ${session.heroTreasure.goldTotal()}`)).toBe(
      true,
    );
    expect(text.includes("No treasure yet")).toBe(false);
  });
});

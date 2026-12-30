import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { RollCageTrap } from "../../src/commands/roll-cage-trap.ts";
import { DiscoverNewTreasureListener } from "../../src/event-handlers/discover-new-treasure-listener.ts";
import { SkippedTurnListener } from "../../src/event-handlers/skipped-turn-listener.ts";
import { Deck } from "../../src/models/deck.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { ScriptedDie } from "../support/monster-fight-fixture.ts";

const level2Room = "room-level-02-green-01";

function emptyTreasureDecks(): TreasureDecks {
  const treasureDecks: TreasureDecks = {
    1: new Deck<TreasureCard>([]),
    2: new Deck<TreasureCard>([]),
    3: new Deck<TreasureCard>([]),
    4: new Deck<TreasureCard>([]),
    5: new Deck<TreasureCard>([]),
    6: new Deck<TreasureCard>([]),
  };
  return treasureDecks;
}

describe("a Cage Trap", () => {
  it("makes the hero skip the next 4 turns after a roll of 4", () => {
    const die = new ScriptedDie([4]);
    const gameContext = buildGameContextForTest(die, {
      board: dungeonBoard,
    });
    gameContext.monsterInPlay = {
      monsterName: "Cage Trap",
      spaceIdentifier: level2Room,
      mustFight: true,
    };
    const skippedTurnListener = new SkippedTurnListener(gameContext);
    skippedTurnListener.listenForHeroCaged();
    const rollCageTrapCommand = new RollCageTrap(gameContext);
    rollCageTrapCommand.call();

    const beginTurnCommand = new BeginTurn(gameContext);
    for (let index = 0; index < 4; index += 1) {
      beginTurnCommand.call();
      expect(gameContext.turn.ended).toBe(true);
    }
    beginTurnCommand.call();
    expect(gameContext.turn.ended).toBe(false);
  });

  it("gives the hero a treasure from the Level 2 treasure deck", () => {
    const die = new ScriptedDie([4]);
    const treasure: TreasureCard = { name: "Gems", gold: 1000 };
    const treasureDecks = emptyTreasureDecks();
    treasureDecks[2] = new Deck<TreasureCard>([treasure]);
    const gameContext = buildGameContextForTest(die, {
      board: dungeonBoard,
      treasureDecks,
    });
    gameContext.monsterInPlay = {
      monsterName: "Cage Trap",
      spaceIdentifier: level2Room,
      mustFight: true,
    };
    const discoverNewTreasureListener = new DiscoverNewTreasureListener(
      gameContext,
    );
    discoverNewTreasureListener.listenForHeroCaged();
    const rollCageTrapCommand = new RollCageTrap(gameContext);
    rollCageTrapCommand.call();

    const heroTreasure = gameContext.heroTreasure;
    expect(heroTreasure.goldTotal()).toBe(1000);
  });
});

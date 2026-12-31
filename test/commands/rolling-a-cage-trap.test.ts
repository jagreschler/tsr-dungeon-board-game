import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import { BeginTurn } from "../../src/commands/begin-turn.ts";
import { RollCageTrap } from "../../src/commands/roll-cage-trap.ts";
import { CageHeroListener } from "../../src/event-handlers/cage-hero-listener.ts";
import { DiscoverNewTreasureListener } from "../../src/event-handlers/discover-new-treasure-listener.ts";
import { SkippedTurnListener } from "../../src/event-handlers/skipped-turn-listener.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { Deck } from "../../src/models/deck.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { FairDie } from "../../src/models/die.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { ScriptedDie } from "../support/monster-fight-fixture.ts";

const level2Room = "room-level-02-green-01";

function level2TreasureDecks(): TreasureDecks {
  const treasure: TreasureCard = { name: "Gems", gold: 1000 };
  const treasureDecks: TreasureDecks = {
    1: new Deck<TreasureCard>([]),
    2: new Deck<TreasureCard>([treasure]),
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

  it("gives the Level 2 treasure only after the 4 caged turns", () => {
    const die = new ScriptedDie([4]);
    const gameContext = buildGameContextForTest(die, {
      board: dungeonBoard,
      treasureDecks: level2TreasureDecks(),
    });
    gameContext.monsterInPlay = {
      monsterName: "Cage Trap",
      spaceIdentifier: level2Room,
      mustFight: true,
    };
    const skippedTurnListener = new SkippedTurnListener(gameContext);
    skippedTurnListener.listenForHeroCaged();
    const cageHeroListener = new CageHeroListener(gameContext);
    cageHeroListener.listenForHeroCaged();
    const discoverNewTreasureListener = new DiscoverNewTreasureListener(
      gameContext,
    );
    discoverNewTreasureListener.listenForHeroReleasedFromCage();
    const rollCageTrapCommand = new RollCageTrap(gameContext);
    rollCageTrapCommand.call();

    expect(gameContext.heroTreasure.goldTotal()).toBe(0);
    const beginTurnCommand = new BeginTurn(gameContext);
    for (let index = 0; index < 4; index += 1) {
      beginTurnCommand.call();
      expect(gameContext.heroTreasure.goldTotal()).toBe(0);
    }
    beginTurnCommand.call();
    expect(gameContext.heroTreasure.goldTotal()).toBe(1000);
  });

  it("gives no treasure after a light wound skip", () => {
    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, {
      board: dungeonBoard,
      treasureDecks: level2TreasureDecks(),
    });
    const skippedTurnListener = new SkippedTurnListener(gameContext);
    skippedTurnListener.listenForHeroLightlyWounded();
    const discoverNewTreasureListener = new DiscoverNewTreasureListener(
      gameContext,
    );
    discoverNewTreasureListener.listenForHeroReleasedFromCage();
    const eventBus = gameContext.eventBus;
    const wounded = new HeroLightlyWounded("Ghouls", level2Room, 4, 6);
    eventBus.publish(wounded);

    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.call();
    beginTurnCommand.call();

    expect(gameContext.heroTreasure.goldTotal()).toBe(0);
  });
});

import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { EVENT_HERO_KILLED } from "../../src/events/hero-killed.ts";
import { FairDie } from "../../src/models/die.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { KnownSecretDoorsQuery } from "../../src/queries/known-secret-doors-query.ts";
import { UsableSecretDoorsQuery } from "../../src/queries/usable-secret-doors-query.ts";
import { buildGameContextForTest } from "../support/build-game-context-for-test.ts";
import { prepareMissedFight } from "../support/missed-fight-setup.ts";
import { recordAttacks } from "../support/recorded-attacks.ts";

afterEach(() => {
  const freshBody = document.createElement("body");
  document.body.replaceWith(freshBody);
});

describe("a monster roll of 2", () => {
  it("sends the hero to Start and forgets every secret door it found", () => {
    const fight = prepareMissedFight(2, true);
    const knownBefore = fight.session.heroTurnState().foundSecretDoors.length;
    const eventBus = fight.session.gameContext.eventBus;
    const attacks = recordAttacks(eventBus);

    fight.roll();

    const heroTurnState = fight.session.heroTurnState();
    const spaceQuery = new SpaceQuery(dungeonBoard);
    const space = spaceQuery.call(heroTurnState.piece.spaceIdentifier);
    const result = document.querySelector("[data-fight-result]");
    expect(knownBefore > 0).toBe(true);
    expect(space?.isStart).toBe(true);
    expect(heroTurnState.piece.identifier).toBe(heroPiece.identifier);
    expect(heroTurnState.foundSecretDoors.length).toBe(0);
    const resultText = result?.textContent ?? "";
    expect(resultText.includes("You missed")).toBe(true);
    expect(resultText.includes("You were killed (2)")).toBe(true);
    expect(attacks).toEqual([{ total: 2, eventName: EVENT_HERO_KILLED }]);
    expect(fight.doorStore === undefined).toBe(false);
    if (fight.doorStore === undefined) {
      return;
    }
    const doorStore = fight.doorStore;
    const die = new FairDie();
    const gameContext = buildGameContextForTest(die, { doorStore });
    const usableSecretDoorsQuery = new UsableSecretDoorsQuery(gameContext);
    const knownSecretDoorsQuery = new KnownSecretDoorsQuery(gameContext);
    const usable = usableSecretDoorsQuery.call(heroPiece.identifier);
    const known = knownSecretDoorsQuery.call(heroPiece.identifier);
    expect(usable.length).toBe(0);
    expect(known.length).toBe(0);

    fight.session.beginNextTurn();
    fight.session.moveTo(fight.roomIdentifier);
    const drawn = document.querySelector("[data-monster-card-overlay]");
    const drawnText = drawn?.textContent ?? "";
    expect(drawnText.includes(fight.names.next)).toBe(true);
    expect(drawnText.includes(fight.names.fought)).toBe(false);
  });
});

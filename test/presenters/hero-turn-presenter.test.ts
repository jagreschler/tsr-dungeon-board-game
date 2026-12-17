import { describe, expect, it } from "vitest";
import { FairDie } from "../../src/models/die.ts";
import { createPiece } from "../../src/models/piece.ts";
import { HeroTurnPresenter } from "../../src/presenters/hero-turn-presenter.ts";
import { buildGameContextForTest } from "../../src/test-support/build-game-context-for-test.ts";
import {
  hallAndNook,
  SECRET_DOOR,
} from "../../src/test-support/secret-door-search-fixture.ts";

describe("HeroTurnPresenter", () => {
  it("lists moves and a searchable secret door while the turn is open", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), { board });
    const piece = createPiece("hero", "hero", "hall");
    const heroTurnPresenter = new HeroTurnPresenter(gameContext);

    const heroTurnState = heroTurnPresenter.call({
      board,
      piece,
      clearedRooms: gameContext.clearedRooms,
      turnHasEnded: false,
    });

    expect(heroTurnState.spacesHeroCanMoveTo.has("nook")).toBe(false);
    expect(heroTurnState.secretDoorsToSearch.length).toBe(1);
    expect(heroTurnState.foundSecretDoors.length).toBe(0);
    expect(heroTurnState.turnHasEnded).toBe(false);
    expect(heroTurnState.playerIdentifier).toBe("hero");
  });

  it("lists no moves and no search once the turn has ended", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), { board });
    gameContext.turn.ended = true;
    const piece = createPiece("hero", "hero", "hall");
    const heroTurnPresenter = new HeroTurnPresenter(gameContext);

    const heroTurnState = heroTurnPresenter.call({
      board,
      piece,
      clearedRooms: gameContext.clearedRooms,
      turnHasEnded: gameContext.turn.ended,
    });

    expect(heroTurnState.spacesHeroCanMoveTo.size).toBe(0);
    expect(heroTurnState.secretDoorsToSearch.length).toBe(0);
    expect(heroTurnState.turnHasEnded).toBe(true);
  });

  it("keeps a found secret door on the snapshot and opens it for movement", () => {
    const board = hallAndNook();
    const gameContext = buildGameContextForTest(new FairDie(), { board });
    gameContext.secretDoorsFound.recordFound("hero", SECRET_DOOR);
    const piece = createPiece("hero", "hero", "hall");
    const heroTurnPresenter = new HeroTurnPresenter(gameContext);

    const heroTurnState = heroTurnPresenter.call({
      board,
      piece,
      clearedRooms: gameContext.clearedRooms,
      turnHasEnded: false,
    });

    expect(heroTurnState.foundSecretDoors.length).toBe(1);
    expect(heroTurnState.secretDoorsToSearch.length).toBe(0);
    expect(heroTurnState.spacesHeroCanMoveTo.has("nook")).toBe(true);
  });
});

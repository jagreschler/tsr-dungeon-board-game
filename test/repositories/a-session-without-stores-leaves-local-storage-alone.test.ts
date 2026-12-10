import { afterEach, describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { createPiece } from "../../src/pieces/piece.ts";
import { CLEARED_ROOMS_STORAGE_KEY } from "../../src/repositories/cleared-room-repository.ts";
import { DROPPED_TREASURE_STORAGE_KEY } from "../../src/repositories/dropped-treasure-repository.ts";
import { SECRET_DOOR_DISCOVERERS_STORAGE_KEY } from "../../src/repositories/secret-door-discoverers-repository.ts";
import { SECRET_DOOR_TURN_RECORDS_STORAGE_KEY } from "../../src/repositories/secret-door-turn-record-repository.ts";
import {
  meetingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../../src/test-support/monster-fight-fixture.ts";

afterEach(() => {
  window.localStorage.clear();
});

describe("a session built without stores", () => {
  it("does not write a search, a drop, or a cleared room to localStorage", () => {
    window.localStorage.clear();
    const secret = dungeonBoard.connections.find((connection) => {
      return connection.kind === "secretDoor";
    });
    expect(secret === undefined).toBe(false);
    if (secret === undefined) {
      return;
    }

    const names = twoMonsterNames("hero");
    const numberToBeat = numberForClass(names.fought, "hero");
    const killFaces = meetingFaces(numberToBeat);
    const die = new ScriptedDie([killFaces[0], killFaces[1], 6]);
    const hero = createPiece("hero", "hero", secret.fromSpaceIdentifier);
    const session = new DungeonSession(dungeonBoard, dungeonLayout, hero, {
      die,
      characterClass: "hero",
    });
    session.fight.call({
      monsterName: names.fought,
      spaceIdentifier: secret.fromSpaceIdentifier,
      characterClass: "hero",
    });
    session.searchForSecretDoor({
      fromSpaceIdentifier: secret.fromSpaceIdentifier,
      toSpaceIdentifier: secret.toSpaceIdentifier,
    });
    session.heroTreasure.receive({ name: "Sack of Gold", gold: 250 });
    const wound = new HeroLightlyWounded(
      "Goblins",
      secret.fromSpaceIdentifier,
      4,
      5,
    );
    session.dispatchEvent(wound);
    const heldAfterDrop = session.heroTreasure.heldCards();
    expect(heldAfterDrop.length).toBe(0);

    const heroTurnState = session.heroTurnState();
    expect(heroTurnState.turnHasEnded).toBe(true);
    expect(session.clearedRooms.has(secret.fromSpaceIdentifier)).toBe(true);
    expect(window.localStorage.getItem(CLEARED_ROOMS_STORAGE_KEY)).toBe(null);
    expect(window.localStorage.getItem(DROPPED_TREASURE_STORAGE_KEY)).toBe(null);
    expect(window.localStorage.getItem(SECRET_DOOR_DISCOVERERS_STORAGE_KEY)).toBe(
      null,
    );
    expect(window.localStorage.getItem(SECRET_DOOR_TURN_RECORDS_STORAGE_KEY)).toBe(
      null,
    );
  });
});

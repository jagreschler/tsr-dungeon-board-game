import { describe, expect, it } from "vitest";
import { dungeonBoard } from "../../src/catalogs/dungeon-board.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { SpaceQuery } from "../../src/queries/space-query.ts";
import { HeroLightlyWounded } from "../../src/events/hero-lightly-wounded.ts";
import { listen } from "../../src/events/listen.ts";
import { TurnEnded } from "../../src/events/turn-ended.ts";
import { prepareDungeonSession } from "../../src/factories/prepare-dungeon-session.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import { createPiece } from "../../src/factories/piece-factory.ts";
import { readBoardPositionsFromStore } from "../../src/repositories/board-position-repository.ts";
import { readDroppedTreasureFromStore } from "../../src/repositories/dropped-treasure-repository.ts";
import {
  attackFaces,
  missingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "../support/monster-fight-fixture.ts";
import { reachableMonsterRoom } from "../support/reachable-monster-room.ts";

function holds(cards: readonly TreasureCard[], name: string): boolean {
  for (const card of cards) {
    if (card.name === name) {
      return true;
    }
  }
  return false;
}

describe("a missed attack", () => {
  it("ends the turn after the monster strikes back", () => {
    const names = twoMonsterNames("hero");
    const numberToBeat = numberForClass(names.fought, "hero");
    const heroMiss = missingFaces(numberToBeat);
    const monsterWound = attackFaces(5);
    const die = new ScriptedDie([
      heroMiss[0],
      heroMiss[1],
      monsterWound[0],
      monsterWound[1],
    ]);
    const roomIdentifier = reachableMonsterRoom();
    const prepared = prepareDungeonSession(
      createPiece("hero", "hero", roomIdentifier),
      dungeonBoard,
      { die, characterClass: "hero" },
    );
    const carried: TreasureCard = { name: "Sack of Gold", gold: 250 };
    prepared.heroTreasure.receive(carried);
    const gameContext = prepared.gameContext;
    const heard: string[] = [];
    let heroWasInACorridor = false;
    let treasureWasDropped = false;
    const eventBus = gameContext.eventBus;
    listen(eventBus, HeroLightlyWounded, () => {
      heard.push(HeroLightlyWounded.eventName);
    });
    listen(eventBus, TurnEnded, () => {
      heard.push(TurnEnded.eventName);
      const boardPositionStore = gameContext.boardPositionStore;
      const positions = readBoardPositionsFromStore(boardPositionStore);
      const destination = positions.hero ?? "";
      const spaceQuery = new SpaceQuery(dungeonBoard);
      const space = spaceQuery.call(destination);
      if (space !== undefined) {
        heroWasInACorridor = space.kind === "corridor";
      }
      const droppedTreasureStore = gameContext.droppedTreasureStore;
      const stored = readDroppedTreasureFromStore(droppedTreasureStore);
      const pile = stored.rooms[roomIdentifier];
      if (pile !== undefined) {
        treasureWasDropped = holds(pile, carried.name);
      }
    });

    const heroAttackMonsterCommand = new HeroAttackMonster(gameContext);
    heroAttackMonsterCommand.call({
      monsterName: names.fought,
      spaceIdentifier: roomIdentifier,
      characterClass: "hero",
    });

    const turn = gameContext.turn;
    expect(turn.ended).toBe(true);
    expect(heard).toEqual([
      HeroLightlyWounded.eventName,
      TurnEnded.eventName,
    ]);
    expect(heroWasInACorridor).toBe(true);
    expect(treasureWasDropped).toBe(true);
  });
});

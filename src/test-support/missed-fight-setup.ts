import { dungeonBoard } from "../board/dungeon-board.ts";
import { dungeonLayout } from "../board/dungeon-layout.ts";
import { HeroAttackMonster } from "../commands/hero-attack-monster.ts";
import { Deck } from "../models/deck.ts";
import { DungeonSession } from "../dungeon-session.ts";
import type { CharacterClass } from "../models/character-class.ts";
import { heroPiece } from "../models/hero-piece.ts";
import type { DoorStore } from "../repositories/secret-door-discoverers-repository.ts";
import { buildGameContextForTest } from "./build-game-context-for-test.ts";
import { drawPlayOverlay } from "./draw-play-overlay.ts";
import {
  attackFaces,
  missingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "./monster-fight-fixture.ts";
import { clickIfPresent, clickRequired, clickSpace } from "./overlay-click.ts";
import { reachableMonsterRoom } from "./reachable-monster-room.ts";
import { seededDoorStore } from "./seeded-door-store.ts";

const characterClass: CharacterClass = "hero";

export type MissedFight = {
  session: DungeonSession;
  deck: Deck<string>;
  doorStore: DoorStore | undefined;
  roomIdentifier: string;
  names: { fought: string; next: string };
  roll: () => void;
};

export function prepareMissedFight(
  attackTotal: number,
  rememberSecretDoors = false,
): MissedFight {
  const names = twoMonsterNames(characterClass);
  const deck = new Deck([names.fought, names.next]);
  const numberToBeat = numberForClass(names.fought, characterClass);
  const heroMiss = missingFaces(numberToBeat);
  const monsterRoll = attackFaces(attackTotal);
  const die = new ScriptedDie([
    heroMiss[0],
    heroMiss[1],
    monsterRoll[0],
    monsterRoll[1],
  ]);
  const gameContext = buildGameContextForTest(die);
  const eventBus = gameContext.eventBus;
  const fight = new HeroAttackMonster(gameContext);
  const doorStore = rememberSecretDoors ? seededDoorStore() : undefined;
  const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
    monsterDeck: deck,
    characterClass,
    die,
    eventBus,
    fight,
    doorStore,
  });
  const svg = drawPlayOverlay(
    session,
    dungeonBoard,
    dungeonLayout,
    deck,
    fight,
  );
  document.body.append(svg);
  const roomIdentifier = reachableMonsterRoom();

  return {
    session,
    deck,
    doorStore,
    roomIdentifier,
    names,
    roll: () => {
      clickSpace(svg, roomIdentifier);
      clickIfPresent("[data-skip-clip]");
      clickRequired("[data-roll-attack]");
    },
  };
}

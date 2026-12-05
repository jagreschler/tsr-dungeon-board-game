import { afterEach } from "vitest";
import { dungeonBoard } from "../board/dungeon-board.ts";
import { dungeonLayout } from "../board/dungeon-layout.ts";
import { findSpace } from "../board/find-space.ts";
import { isOccupiedLevel1Room } from "../board/is-occupied-level-1-room.ts";
import { MonsterDeck } from "../cards/monster-deck.ts";
import { everySecretDoor } from "../debug-tools/every-secret-door.ts";
import { DungeonSession } from "../dungeon-session.ts";
import { listMoveStepCounts } from "../movement/list-spaces-a-hero-can-move-to.ts";
import { heroPiece } from "../pieces/hero-piece.ts";
import type { CharacterClass } from "../secret-doors/character-class.ts";
import type { DoorStore } from "../secret-doors/found-secret-door-save.ts";
import { writePlayerSecretDoors } from "../secret-doors/found-secret-door-save.ts";
import { MonsterFight } from "../combat/monster-fight.ts";
import { drawPlayOverlay } from "./draw-play-overlay.ts";
import {
  attackFaces,
  missingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "./monster-fight-fixture.ts";

const characterClass: CharacterClass = "hero";

afterEach(() => {
  const freshBody = document.createElement("body");
  document.body.replaceWith(freshBody);
});

export type MissedFight = {
  session: DungeonSession;
  deck: MonsterDeck;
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
  const deck = new MonsterDeck([names.fought, names.next]);
  const numberToBeat = numberForClass(names.fought, characterClass);
  const heroMiss = missingFaces(numberToBeat);
  const monsterRoll = attackFaces(attackTotal);
  const die = new ScriptedDie([
    heroMiss[0],
    heroMiss[1],
    monsterRoll[0],
    monsterRoll[1],
  ]);
  const fight = new MonsterFight(characterClass, die);
  const doorStore = rememberSecretDoors ? seededDoorStore() : undefined;
  const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
    monsterDeck: deck,
    characterClass,
    die,
    fight,
    doorStore,
  });
  const svg = drawPlayOverlay(session, dungeonBoard, dungeonLayout, deck, fight);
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

function seededDoorStore(): DoorStore {
  const store = memoryDoorStore();
  const doors = everySecretDoor(dungeonBoard);
  writePlayerSecretDoors(store, heroPiece.identifier, {
    usable: doors,
    foundThisTurn: [],
    searchedThisTurn: false,
  });
  return store;
}

function memoryDoorStore(): DoorStore {
  const values = new Map<string, string>();
  return {
    getItem(key: string): string | null {
      const value = values.get(key);
      if (value === undefined) {
        return null;
      }
      return value;
    },
    setItem(key: string, value: string): void {
      values.set(key, value);
    },
  };
}

function reachableMonsterRoom(): string {
  const steps = listMoveStepCounts(
    dungeonBoard,
    heroPiece.spaceIdentifier,
    [],
    [],
    [],
  );
  for (const spaceIdentifier of steps.keys()) {
    const space = findSpace(dungeonBoard, spaceIdentifier);
    if (isOccupiedLevel1Room(space)) {
      return spaceIdentifier;
    }
  }
  throw new Error("no Level 1 room in reach of Start");
}

function clickSpace(svg: SVGSVGElement, spaceIdentifier: string): void {
  const highlight = svg.querySelector(
    `[data-move-highlight='${spaceIdentifier}']`,
  );
  if (highlight === null) {
    throw new Error("room highlight is missing");
  }
  highlight.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

function clickIfPresent(selector: string): void {
  const control = document.querySelector(selector);
  if (control === null) {
    return;
  }
  control.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

function clickRequired(selector: string): void {
  const control = document.querySelector(selector);
  if (control === null) {
    throw new Error("attack roll is missing");
  }
  control.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

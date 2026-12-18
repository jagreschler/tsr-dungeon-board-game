import { dungeonBoard } from "../../src/board/dungeon-board.ts";
import { dungeonLayout } from "../../src/board/dungeon-layout.ts";
import type { SpaceKind } from "../../src/models/space-kind.ts";
import { HeroAttackMonster } from "../../src/commands/hero-attack-monster.ts";
import { Deck } from "../../src/models/deck.ts";
import { DungeonSession } from "../../src/dungeon-session.ts";
import type { CharacterClass } from "../../src/models/character-class.ts";
import { heroPiece } from "../../src/models/hero-piece.ts";
import { placeBoard } from "../../src/rendering/place-board.ts";
import type { ClearedRoomStore } from "../../src/repositories/cleared-room-repository.ts";
import { buildGameContextForTest } from "./build-game-context-for-test.ts";
import {
  meetingFaces,
  numberForClass,
  ScriptedDie,
  twoMonsterNames,
} from "./monster-fight-fixture.ts";

const characterClass: CharacterClass = "hero";

export type ArmedFight = {
  session: DungeonSession;
  fight: HeroAttackMonster;
  monsterName: string;
};

export function spaceIdentifierOf(kind: SpaceKind): string {
  const space = dungeonBoard.spaces.find((candidate) => {
    return candidate.kind === kind;
  });
  if (space === undefined) {
    throw new Error(`the board has no ${kind}`);
  }
  return space.identifier;
}

export function armedFight(clearedRoomStore?: ClearedRoomStore): ArmedFight {
  const names = twoMonsterNames(characterClass);
  const die = new ScriptedDie(
    meetingFaces(numberForClass(names.fought, characterClass)),
  );
  const gameContext = buildGameContextForTest(die);
  const eventBus = gameContext.eventBus;
  const fight = new HeroAttackMonster(gameContext);
  const session = new DungeonSession(dungeonBoard, dungeonLayout, heroPiece, {
    monsterDeck: new Deck([names.fought]),
    characterClass,
    die,
    eventBus,
    fight,
    clearedRoomStore,
  });
  const armed: ArmedFight = {
    session,
    fight,
    monsterName: names.fought,
  };
  return armed;
}

export function mountBoard(session: DungeonSession): SVGSVGElement {
  const host = document.createElement("main");
  document.body.append(host);
  return placeBoard(host, session);
}

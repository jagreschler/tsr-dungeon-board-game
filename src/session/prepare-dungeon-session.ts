import type { Board } from "../board/board.ts";
import type { Deck } from "../cards/deck.ts";
import type { HeroTreasure } from "../cards/hero-treasure.ts";
import type { TreasureCardDealer } from "../cards/treasure-card-dealer.ts";
import type { ClearedRooms } from "../combat/cleared-rooms.ts";
import {
  openFightSupplies,
  type FightSupplyOptions,
} from "../combat/fight-supplies.ts";
import { listenForMonsterAttack } from "../combat/listen-for-monster-attack.ts";
import type { MonsterFight } from "../combat/monster-fight.ts";
import type { SecretDoor } from "../movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { placePieceOnSpace, type Piece } from "../pieces/piece.ts";
import type { CharacterClass } from "../secret-doors/character-class.ts";
import { FairDie, type Die } from "../secret-doors/die.ts";
import type { DoorStore } from "../repositories/secret-door-discoverers-repository.ts";
import { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { Turn } from "../turns/turn.ts";

export type DungeonSessionOptions = {
  foundSecretDoors?: readonly SecretDoor[];
  characterClass?: CharacterClass;
  die?: Die;
  doorStore?: DoorStore;
} & FightSupplyOptions;

export type PreparedDungeonSession = {
  piece: Piece;
  characterClass: CharacterClass;
  die: Die;
  secretDoors: SecretDoorDiscoveries;
  turn: Turn;
  monsterDeck: Deck<string>;
  fight: MonsterFight;
  heroTreasure: HeroTreasure;
  treasureDealer: TreasureCardDealer;
  clearedRooms: ClearedRooms;
};

export function prepareDungeonSession(
  session: EventTarget,
  piece: Piece,
  board: Board,
  options: DungeonSessionOptions,
  hooks: {
    onFightResolved: () => void;
    heroSpaceIdentifier: () => string;
    moveHero: (spaceIdentifier: string) => void;
  },
): PreparedDungeonSession {
  const placed = placePieceOnSpace(piece, piece.spaceIdentifier);
  const characterClass =
    options.characterClass === undefined ? "hero" : options.characterClass;
  const die = options.die === undefined ? new FairDie() : options.die;
  const secretDoors = SecretDoorDiscoveries.open(piece.identifier, {
    doorStore: options.doorStore,
    foundSecretDoors: options.foundSecretDoors,
  });
  const turn = new Turn(session);
  secretDoors.listenForTurnBegan(session);
  if (secretDoors.hasSearchedThisTurn() === true) {
    turn.end();
  }
  const supplies = openFightSupplies({
    session,
    board,
    characterClass,
    die,
    onFightResolved: hooks.onFightResolved,
    options,
  });
  listenForMonsterAttack({
    board,
    secretDoors,
    turn,
    clearedRooms: supplies.clearedRooms,
    heroSpaceIdentifier: hooks.heroSpaceIdentifier,
    moveHero: hooks.moveHero,
    heroTreasure: supplies.heroTreasure,
    droppedTreasure: supplies.droppedTreasure,
    events: session,
    die,
    fight: supplies.fight,
  });
  return {
    piece: placed,
    characterClass,
    die,
    secretDoors,
    turn,
    monsterDeck: supplies.monsterDeck,
    fight: supplies.fight,
    heroTreasure: supplies.heroTreasure,
    treasureDealer: supplies.treasureDealer,
    clearedRooms: supplies.clearedRooms,
  };
}

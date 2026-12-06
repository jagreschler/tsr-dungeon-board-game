import type { Board } from "./board/board.ts";
import { findSpace } from "./board/find-space.ts";
import { isOccupiedLevel1Room } from "./board/is-occupied-level-1-room.ts";
import {
  EVENT_ROOM_ENTERED,
  type RoomEnteredDetail,
} from "./events/room-entered.ts";
import type { BoardLayout } from "./board/space-placement.ts";
import type { Deck } from "./cards/deck.ts";
import type { HeroTreasure } from "./cards/hero-treasure.ts";
import type { TreasureCardDealer } from "./cards/treasure-card-dealer.ts";
import type { ClearedRooms } from "./combat/cleared-rooms.ts";
import {
  openFightSupplies,
  type FightSupplyOptions,
} from "./combat/fight-supplies.ts";
import { MonsterAttackAftermath } from "./combat/monster-attack-aftermath.ts";
import { MonsterAttack } from "./combat/monster-attack.ts";
import type { MonsterFight } from "./combat/monster-fight.ts";
import type { SecretDoor } from "./movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { listMoveStepCounts } from "./movement/list-spaces-a-hero-can-move-to.ts";
import {
  EVENT_SPACE_LEFT,
  type SpaceLeftCause,
  type SpaceLeftDetail,
} from "./events/space-left.ts";
import { placePieceOnSpace, type Piece } from "./pieces/piece.ts";
import type { SeatedPlayer } from "./players/seated-player.ts";
import type { CharacterClass } from "./secret-doors/character-class.ts";
import { FairDie, type Die } from "./secret-doors/die.ts";
import type { DoorStore } from "./secret-doors/found-secret-door-save.ts";
import { PlayerSecretDoors } from "./secret-doors/player-secret-doors.ts";
import {
  searchSecretDoor,
  unfoundSecretDoorsBeside,
} from "./secret-doors/secret-door-search.ts";
import {
  EVENT_SECRET_DOOR_FOUND,
  EVENT_SECRET_DOOR_SEARCH_FAILED,
  type SecretDoorRolledDetail,
} from "./events/secret-door-events.ts";
import { EVENT_PLAY_CHANGED } from "./events/play-changed.ts";
import { Turn } from "./turns/turn.ts";

export type Play = {
  piece: Piece;
  stepCounts: ReadonlyMap<string, number>;
  playerIdentifier: string;
  secretDoorsToSearch: readonly SecretDoor[];
  foundSecretDoors: readonly SecretDoor[];
  turnHasEnded: boolean;
};

export class DungeonSession extends EventTarget {
  private piece: Piece;
  readonly monsterDeck: Deck<string>;
  readonly heroTreasure: HeroTreasure;
  readonly treasureDealer: TreasureCardDealer;
  private readonly characterClass: CharacterClass;
  private readonly die: Die;
  private readonly secretDoors: PlayerSecretDoors;
  private readonly turn: Turn;
  readonly fight: MonsterFight;
  readonly clearedRooms: ClearedRooms;

  constructor(
    readonly board: Board,
    readonly layout: BoardLayout,
    piece: Piece,
    options: {
      foundSecretDoors?: readonly SecretDoor[];
      characterClass?: CharacterClass;
      die?: Die;
      doorStore?: DoorStore;
    } & FightSupplyOptions = {},
  ) {
    super();
    this.piece = placePieceOnSpace(piece, piece.spaceIdentifier);
    this.characterClass = options.characterClass ?? "hero";
    this.die = options.die ?? new FairDie();
    this.secretDoors = PlayerSecretDoors.open(piece.identifier, {
      doorStore: options.doorStore,
      foundSecretDoors: options.foundSecretDoors,
    });
    this.turn = new Turn(this);
    this.secretDoors.listen(this);
    if (this.secretDoors.hasSearchedThisTurn()) {
      this.turn.end();
    }
    const supplies = openFightSupplies({
      session: this,
      board: this.board,
      characterClass: this.characterClass,
      die: this.die,
      onFightResolved: () => {
        this.finishTurnAfterFight();
      },
      options,
    });
    this.monsterDeck = supplies.monsterDeck;
    this.fight = supplies.fight;
    this.heroTreasure = supplies.heroTreasure;
    this.treasureDealer = supplies.treasureDealer;
    this.clearedRooms = supplies.clearedRooms;
    const monsterAttack = new MonsterAttack(this.die);
    monsterAttack.listenForMonsterMissed(this.fight, this);
    const aftermath = new MonsterAttackAftermath({
      board: this.board,
      secretDoors: this.secretDoors,
      turn: this.turn,
      clearedRooms: this.clearedRooms,
      heroSpaceIdentifier: () => this.piece.spaceIdentifier,
      moveHero: (spaceIdentifier) => {
        this.moveTo(spaceIdentifier, "monsterAttack");
      },
      heroTreasure: supplies.heroTreasure,
      droppedTreasure: supplies.droppedTreasure,
      events: this,
    });
    aftermath.listen();
  }

  play(): Play {
    const stepCounts = this.turn.hasEnded()
      ? new Map<string, number>()
      : listMoveStepCounts(
          this.board,
          this.piece.spaceIdentifier,
          this.secretDoors.usable(),
          [],
          this.clearedRooms.spaceIdentifiers(),
        );
    return {
      piece: this.piece,
      stepCounts,
      playerIdentifier: this.piece.identifier,
      secretDoorsToSearch: unfoundSecretDoorsBeside(
        this.board,
        this.secretDoors,
        this.piece.spaceIdentifier,
      ),
      foundSecretDoors: this.secretDoors.known(),
      turnHasEnded: this.turn.hasEnded(),
    };
  }

  players(): readonly SeatedPlayer[] {
    const seated: SeatedPlayer = {
      identifier: this.piece.identifier,
      characterClass: this.characterClass,
      treasure: this.heroTreasure,
    };
    return [seated];
  }

  moveTo(spaceIdentifier: string, cause: SpaceLeftCause = "step"): void {
    const previousSpaceIdentifier = this.piece.spaceIdentifier;
    this.piece = placePieceOnSpace(this.piece, spaceIdentifier);
    const left: SpaceLeftDetail = {
      spaceIdentifier: previousSpaceIdentifier,
      cause,
    };
    this.dispatchEvent(
      new CustomEvent<SpaceLeftDetail>(EVENT_SPACE_LEFT, { detail: left }),
    );
    const beside = unfoundSecretDoorsBeside(
      this.board,
      this.secretDoors,
      spaceIdentifier,
    );
    if (beside.length > 0) {
      this.turn.end();
    }
    this.publishPlay();
    this.publishMonsterRoomIfNeeded(spaceIdentifier);
  }

  searchForSecretDoor(door: SecretDoor): void {
    const result = searchSecretDoor({
      board: this.board,
      characterClass: this.characterClass,
      die: this.die,
      doors: this.secretDoors,
      spaceIdentifier: this.piece.spaceIdentifier,
      door,
    });
    if (result === undefined) {
      return;
    }

    this.turn.end();
    const detail: SecretDoorRolledDetail = {
      playerIdentifier: this.piece.identifier,
      roll: result.roll,
      fromSpaceIdentifier: result.door.fromSpaceIdentifier,
      toSpaceIdentifier: result.door.toSpaceIdentifier,
    };
    this.dispatchEvent(
      new CustomEvent<SecretDoorRolledDetail>(secretDoorEventName(result.found), {
        detail,
      }),
    );
    this.publishPlay();
  }

  beginNextTurn(): void {
    this.turn.begin();
    this.publishPlay();
  }

  private publishPlay(): void {
    this.dispatchEvent(new CustomEvent(EVENT_PLAY_CHANGED));
  }

  private publishMonsterRoomIfNeeded(spaceIdentifier: string): void {
    const space = findSpace(this.board, spaceIdentifier);
    if (isOccupiedLevel1Room(space) === false) {
      return;
    }
    if (this.clearedRooms.has(spaceIdentifier)) {
      return;
    }

    const detail: RoomEnteredDetail = {
      roomType: "monster",
      spaceIdentifier,
    };
    this.dispatchEvent(
      new CustomEvent<RoomEnteredDetail>(EVENT_ROOM_ENTERED, { detail }),
    );
  }

  private finishTurnAfterFight(): void {
    this.turn.end();
    this.publishPlay();
  }
}

function secretDoorEventName(found: boolean): string {
  if (found) {
    return EVENT_SECRET_DOOR_FOUND;
  }
  return EVENT_SECRET_DOOR_SEARCH_FAILED;
}

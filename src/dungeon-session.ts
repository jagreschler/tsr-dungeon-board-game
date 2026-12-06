import type { Board } from "./board/board.ts";
import type { BoardLayout } from "./board/space-placement.ts";
import type { Deck } from "./cards/deck.ts";
import type { HeroTreasure } from "./cards/hero-treasure.ts";
import type { TreasureCardDealer } from "./cards/treasure-card-dealer.ts";
import type { ClearedRooms } from "./combat/cleared-rooms.ts";
import type { MonsterFight } from "./combat/monster-fight.ts";
import { PlayChanged } from "./events/play-changed.ts";
import type { SecretDoor } from "./movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { currentPlay, type Play } from "./movement/current-play.ts";
import { moveHeroTo } from "./movement/move-hero-to.ts";
import type { SpaceLeftCause } from "./events/space-left.ts";
import type { Piece } from "./pieces/piece.ts";
import type { SeatedPlayer } from "./players/seated-player.ts";
import type { CharacterClass } from "./secret-doors/character-class.ts";
import type { Die } from "./secret-doors/die.ts";
import { PlayerSecretDoors } from "./secret-doors/player-secret-doors.ts";
import { recordSecretDoorSearch } from "./secret-doors/record-secret-door-search.ts";
import {
  prepareDungeonSession,
  type DungeonSessionOptions,
} from "./session/prepare-dungeon-session.ts";
import { Turn } from "./turns/turn.ts";

export type { Play };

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
    options: DungeonSessionOptions = {},
  ) {
    super();
    const prepared = prepareDungeonSession(this, piece, this.board, options, {
      onFightResolved: () => this.finishTurnAfterFight(),
      heroSpaceIdentifier: () => this.piece.spaceIdentifier,
      moveHero: (spaceIdentifier) =>
        this.moveTo(spaceIdentifier, "monsterAttack"),
    });
    this.piece = prepared.piece;
    this.characterClass = prepared.characterClass;
    this.die = prepared.die;
    this.secretDoors = prepared.secretDoors;
    this.turn = prepared.turn;
    this.monsterDeck = prepared.monsterDeck;
    this.fight = prepared.fight;
    this.heroTreasure = prepared.heroTreasure;
    this.treasureDealer = prepared.treasureDealer;
    this.clearedRooms = prepared.clearedRooms;
  }

  play(): Play {
    return currentPlay({
      ...this.readHero(),
      turnHasEnded: this.turn.hasEnded(),
    });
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
    moveHeroTo({
      ...this.readHero(),
      spaceIdentifier,
      cause,
      storePiece: (piece) => {
        this.piece = piece;
      },
    });
  }

  searchForSecretDoor(door: SecretDoor): void {
    const searched = recordSecretDoorSearch({
      ...this.readHero(),
      door,
    });
    if (searched === false) {
      return;
    }
    this.publishPlay();
  }

  beginNextTurn(): void {
    this.turn.begin();
    this.publishPlay();
  }

  private readHero() {
    return {
      board: this.board,
      piece: this.piece,
      secretDoors: this.secretDoors,
      clearedRooms: this.clearedRooms,
      turn: this.turn,
      events: this,
      characterClass: this.characterClass,
      die: this.die,
      doors: this.secretDoors,
      spaceIdentifier: this.piece.spaceIdentifier,
      playerIdentifier: this.piece.identifier,
    };
  }

  private publishPlay(): void {
    this.dispatchEvent(new PlayChanged());
  }

  private finishTurnAfterFight(): void {
    this.turn.end();
    this.publishPlay();
  }
}

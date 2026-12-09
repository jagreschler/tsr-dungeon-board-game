import type { Board } from "./board/board.ts";
import type { BoardLayout } from "./board/space-placement.ts";
import type { HeroAttackMonster } from "./combat/hero-attack-monster.ts";
import { ChangePieceLocation } from "./commands/change-piece-location.ts";
import { EndTurn } from "./commands/end-turn.ts";
import { moveHeroTo } from "./commands/move-hero-to.ts";
import type { GameContext } from "./contexts/game-context.ts";
import type { HeroMovedCause } from "./events/hero-moved.ts";
import type { CharacterClass } from "./models/character-class.ts";
import type { ClearedRooms } from "./models/cleared-rooms.ts";
import type { Deck } from "./models/deck.ts";
import type { HeroTreasure } from "./models/hero-treasure.ts";
import type { SecretDoor } from "./movement/list-neighbor-spaces-a-hero-can-step-to.ts";
import { placePieceOnSpace, type Piece } from "./pieces/piece.ts";
import type { SeatedPlayer } from "./players/seated-player.ts";
import {
  currentHeroTurnState,
  type HeroTurnState,
} from "./queries/current-hero-turn-state.ts";
import { listHeroStepCounts } from "./queries/list-hero-step-counts.ts";
import { FindPieceLocation } from "./queries/find-piece-location.ts";
import type { Die } from "./secret-doors/die.ts";
import type { SecretDoorDiscoveries } from "./secret-doors/secret-door-discoveries.ts";
import { recordSecretDoorSearch } from "./secret-doors/record-secret-door-search.ts";
import {
  prepareDungeonSession,
  type DungeonSessionOptions,
  type PreparedDungeonSession,
} from "./session/prepare-dungeon-session.ts";
import type { Turn } from "./turns/turn.ts";

export type { HeroTurnState };

type HeroState = {
  board: Board;
  piece: Piece;
  secretDoors: SecretDoorDiscoveries;
  clearedRooms: ClearedRooms;
  turn: Turn;
  events: EventTarget;
  characterClass: CharacterClass;
  die: Die;
  doors: SecretDoorDiscoveries;
  spaceIdentifier: string;
  playerIdentifier: string;
};

export class DungeonSession extends EventTarget {
  private readonly preparedDungeonSession: PreparedDungeonSession;
  private readonly findPieceLocationQuery: FindPieceLocation;
  private readonly changePieceLocationCommand: ChangePieceLocation;

  constructor(
    readonly board: Board,
    readonly layout: BoardLayout,
    piece: Piece,
    options: DungeonSessionOptions = {},
  ) {
    super();
    this.preparedDungeonSession = prepareDungeonSession(this, piece, this.board, options, {
      onFightResolved: () => this.finishTurnAfterFight(),
    });
    this.findPieceLocationQuery = new FindPieceLocation(this.gameContext);
    this.changePieceLocationCommand = new ChangePieceLocation(this.gameContext);
  }

  get monsterDeck(): Deck<string> {
    return this.preparedDungeonSession.monsterDeck;
  }

  get heroTreasure(): HeroTreasure {
    return this.preparedDungeonSession.heroTreasure;
  }

  get fight(): HeroAttackMonster {
    return this.preparedDungeonSession.fight;
  }

  get characterClass(): CharacterClass {
    return this.preparedDungeonSession.characterClass;
  }

  get gameContext(): GameContext {
    return this.preparedDungeonSession.gameContext;
  }

  get clearedRooms(): ClearedRooms {
    return this.preparedDungeonSession.clearedRooms;
  }

  heroTurnState(): HeroTurnState {
    const heroTurnState = currentHeroTurnState({
      ...this.buildHeroState(),
      turnHasEnded: this.preparedDungeonSession.turn.hasEnded(),
      gameContext: this.gameContext,
    });
    return heroTurnState;
  }

  listStepCounts(): ReadonlyMap<string, number> {
    const heroState = this.buildHeroState();
    const stepCounts = listHeroStepCounts({
      board: heroState.board,
      spaceIdentifier: heroState.spaceIdentifier,
      secretDoors: heroState.secretDoors,
      clearedRooms: heroState.clearedRooms,
      turnHasEnded: heroState.turn.hasEnded(),
    });
    return stepCounts;
  }

  players(): readonly SeatedPlayer[] {
    const seated: SeatedPlayer = {
      identifier: this.preparedDungeonSession.piece.identifier,
      characterClass: this.preparedDungeonSession.characterClass,
      treasure: this.preparedDungeonSession.heroTreasure,
    };
    return [seated];
  }

  moveTo(spaceIdentifier: string, cause: HeroMovedCause = "step"): void {
    moveHeroTo({
      ...this.buildHeroState(),
      spaceIdentifier,
      cause,
      changePieceLocationCommand: this.changePieceLocationCommand,
      storePiece: (moved) => {
        this.preparedDungeonSession.piece = moved;
      },
    });
  }

  searchForSecretDoor(door: SecretDoor): void {
    recordSecretDoorSearch({
      ...this.buildHeroState(),
      door,
      gameContext: this.gameContext,
    });
  }

  beginNextTurn(): void {
    this.preparedDungeonSession.turn.begin();
  }

  private buildHeroState(): HeroState {
    const piece = this.pieceOnBoard();
    const heroState: HeroState = {
      board: this.board,
      piece,
      secretDoors: this.preparedDungeonSession.secretDoors,
      clearedRooms: this.preparedDungeonSession.clearedRooms,
      turn: this.preparedDungeonSession.turn,
      events: this,
      characterClass: this.preparedDungeonSession.characterClass,
      die: this.preparedDungeonSession.die,
      doors: this.preparedDungeonSession.secretDoors,
      spaceIdentifier: piece.spaceIdentifier,
      playerIdentifier: piece.identifier,
    };
    return heroState;
  }

  private pieceOnBoard(): Piece {
    const piece = this.preparedDungeonSession.piece;
    const spaceIdentifier = this.findPieceLocationQuery.execute(piece.identifier);
    if (spaceIdentifier === undefined) {
      return piece;
    }
    if (spaceIdentifier === piece.spaceIdentifier) {
      return piece;
    }
    const placed = placePieceOnSpace(piece, spaceIdentifier);
    this.preparedDungeonSession.piece = placed;
    return placed;
  }

  private finishTurnAfterFight(): void {
    const endTurnCommand = new EndTurn(this.gameContext);
    endTurnCommand.execute();
  }
}

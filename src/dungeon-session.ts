import type { Board } from "./board/board.ts";
import type { BoardLayout } from "./board/space-placement.ts";
import { BeginTurn } from "./commands/begin-turn.ts";
import { ChangePieceLocation } from "./commands/change-piece-location.ts";
import type { HeroAttackMonster } from "./commands/hero-attack-monster.ts";
import { moveHeroTo } from "./commands/move-hero-to.ts";
import { SearchSecretDoor } from "./commands/search-secret-door.ts";
import type { GameContext } from "./contexts/game-context.ts";
import type { HeroMovedCause } from "./events/hero-moved.ts";
import {
  prepareDungeonSession,
  type DungeonSessionOptions,
  type PreparedDungeonSession,
} from "./factories/prepare-dungeon-session.ts";
import type { CharacterClass } from "./models/character-class.ts";
import type { ClearedRooms } from "./models/cleared-rooms.ts";
import type { Deck } from "./models/deck.ts";
import type { Die } from "./models/die.ts";
import type { HeroTreasure } from "./models/hero-treasure.ts";
import { placePieceOnSpace, type Piece } from "./models/piece.ts";
import type { SeatedPlayer } from "./models/seated-player.ts";
import type { SecretDoor } from "./models/secret-door.ts";
import type { Turn } from "./models/turn.ts";
import {
  HeroTurnPresenter,
  type HeroTurnState,
} from "./presenters/hero-turn-presenter.ts";
import { PieceLocationQuery } from "./queries/piece-location-query.ts";

export type { HeroTurnState };

type HeroState = {
  board: Board;
  piece: Piece;
  clearedRooms: ClearedRooms;
  turn: Turn;
  events: EventTarget;
  characterClass: CharacterClass;
  die: Die;
  spaceIdentifier: string;
  playerIdentifier: string;
};

export class DungeonSession extends EventTarget {
  private readonly preparedDungeonSession: PreparedDungeonSession;
  private readonly findPieceLocationQuery: PieceLocationQuery;
  private readonly changePieceLocationCommand: ChangePieceLocation;
  private heroTurnPresenterCache: HeroTurnPresenter | undefined;
  private searchSecretDoorCommandCache: SearchSecretDoor | undefined;

  constructor(
    readonly board: Board,
    readonly layout: BoardLayout,
    piece: Piece,
    options: DungeonSessionOptions = {},
  ) {
    super();
    this.preparedDungeonSession = prepareDungeonSession(
      this,
      piece,
      this.board,
      options,
    );
    this.findPieceLocationQuery = new PieceLocationQuery(this.gameContext);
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
    const piece = this.pieceOnBoard();
    const heroTurnPresenter = this.heroTurnPresenter();
    const heroTurnState = heroTurnPresenter.call({
      board: this.board,
      piece,
      clearedRooms: this.preparedDungeonSession.clearedRooms,
      turnHasEnded: this.gameContext.turn.ended,
    });
    return heroTurnState;
  }

  players(): readonly SeatedPlayer[] {
    const seated = this.gameContext.player;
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
    const heroState = this.buildHeroState();
    const searchSecretDoorCommand = this.searchSecretDoorCommand();
    searchSecretDoorCommand.call({
      characterClass: heroState.characterClass,
      die: heroState.die,
      pieceIdentifier: heroState.playerIdentifier,
      spaceIdentifier: heroState.spaceIdentifier,
      door,
    });
  }

  beginNextTurn(): void {
    const gameContext = this.gameContext;
    const beginTurnCommand = new BeginTurn(gameContext);
    beginTurnCommand.call();
  }

  private searchSecretDoorCommand(): SearchSecretDoor {
    if (this.searchSecretDoorCommandCache === undefined) {
      this.searchSecretDoorCommandCache = new SearchSecretDoor(
        this.gameContext,
      );
    }
    return this.searchSecretDoorCommandCache;
  }

  private heroTurnPresenter(): HeroTurnPresenter {
    if (this.heroTurnPresenterCache === undefined) {
      this.heroTurnPresenterCache = new HeroTurnPresenter(this.gameContext);
    }
    return this.heroTurnPresenterCache;
  }

  private buildHeroState(): HeroState {
    const piece = this.pieceOnBoard();
    const heroState: HeroState = {
      board: this.board,
      piece,
      clearedRooms: this.preparedDungeonSession.clearedRooms,
      turn: this.gameContext.turn,
      events: this,
      characterClass: this.preparedDungeonSession.characterClass,
      die: this.preparedDungeonSession.die,
      spaceIdentifier: piece.spaceIdentifier,
      playerIdentifier: piece.identifier,
    };
    return heroState;
  }

  private pieceOnBoard(): Piece {
    const piece = this.preparedDungeonSession.piece;
    const spaceIdentifier = this.findPieceLocationQuery.call(piece.identifier);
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
}

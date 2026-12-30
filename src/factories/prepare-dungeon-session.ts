import type { Board } from "../models/board.ts";
import type { TreasureDecks } from "../catalogs/treasure-decks.ts";
import type { MonsterDecks } from "../catalogs/monster-decks.ts";
import { createTreasureDecks } from "./treasure-decks-factory.ts";
import { createMonsterDecks } from "./monster-decks-factory.ts";
import { ChangePieceLocation } from "../commands/change-piece-location.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { EventBus } from "../events/event-bus.ts";
import { registerEventHandlers } from "../event-handlers/register-event-handlers.ts";
import type { CharacterClass } from "../models/character-class.ts";
import { ClearedRooms } from "../repositories/cleared-rooms.ts";
import { FairDie, type Die } from "../models/die.ts";
import { DroppedTreasure } from "../repositories/dropped-treasure.ts";
import type { HeroTreasure } from "../models/hero-treasure.ts";
import { createHeroTreasure } from "./hero-treasure-factory.ts";
import { placePieceOnSpace } from "./piece-factory.ts";
import type { Piece } from "../models/piece.ts";
import type { SeatedPlayer } from "../models/seated-player.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { SecretDoorsFoundRepository } from "../repositories/secret-doors-found-repository.ts";
import type { Turn } from "../models/turn.ts";
import type { BoardPositionStore } from "../repositories/board-position-repository.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../repositories/dropped-treasure-repository.ts";
import {
  readHeroTreasureFromStore,
  type HeroTreasureStore,
} from "../repositories/hero-treasure-repository.ts";
import type { TreasureDecksStore } from "../repositories/treasure-decks-repository.ts";
import type { MonsterInPlayStore } from "../repositories/monster-in-play-repository.ts";
import type { SavedGameStore } from "../repositories/saved-game-repository.ts";
import { MemoryStore } from "../repositories/memory-store.ts";
import {
  readSecretDoorDiscoverersFromStore,
  writeSecretDoorDiscoverersToStore,
  type DoorStore,
} from "../repositories/secret-door-discoverers-repository.ts";
import { readTurnFromStore } from "../repositories/turn-repository.ts";
import { SavedSpaceQuery } from "../queries/saved-space-query.ts";

export type DungeonSessionOptions = {
  foundSecretDoors?: readonly SecretDoor[];
  characterClass?: CharacterClass;
  die?: Die;
  doorStore?: DoorStore;
  boardPositionStore?: BoardPositionStore;
  monsterDecks?: MonsterDecks;
  eventBus?: EventBus;
  treasureDecks?: TreasureDecks;
  clearedRoomStore?: ClearedRoomStore;
  droppedTreasureStore?: DroppedTreasureStore;
  heroTreasureStore?: HeroTreasureStore;
  treasureDecksStore?: TreasureDecksStore;
  monsterInPlayStore?: MonsterInPlayStore;
  savedGameStore?: SavedGameStore;
};

export type PreparedDungeonSession = {
  piece: Piece;
  characterClass: CharacterClass;
  die: Die;
  turn: Turn;
  heroTreasure: HeroTreasure;
  clearedRooms: ClearedRooms;
  gameContext: GameContext;
};

export function prepareDungeonSession(
  piece: Piece,
  board: Board,
  options: DungeonSessionOptions,
): PreparedDungeonSession {
  const characterClass =
    options.characterClass === undefined ? "hero" : options.characterClass;
  const die = options.die === undefined ? new FairDie() : options.die;
  const eventBus = options.eventBus ?? new EventBus();
  const boardPositionStore = options.boardPositionStore ?? new MemoryStore();
  const clearedRoomStore = options.clearedRoomStore ?? new MemoryStore();
  const droppedTreasureStore = options.droppedTreasureStore ?? new MemoryStore();
  const heroTreasureStore =
    options.heroTreasureStore === undefined
      ? new MemoryStore()
      : options.heroTreasureStore;
  const treasureDecksStore =
    options.treasureDecksStore === undefined
      ? new MemoryStore()
      : options.treasureDecksStore;
  const monsterInPlayStore =
    options.monsterInPlayStore === undefined
      ? new MemoryStore()
      : options.monsterInPlayStore;
  const savedGameStore =
    options.savedGameStore === undefined
      ? new MemoryStore()
      : options.savedGameStore;
  const doorStore = options.doorStore ?? new MemoryStore();
  const storedHeroCards = readHeroTreasureFromStore(heroTreasureStore);
  const heroTreasure = createHeroTreasure(storedHeroCards);
  const treasureDecks =
    options.treasureDecks === undefined
      ? createTreasureDecks(treasureDecksStore)
      : options.treasureDecks;
  const monsterDecks =
    options.monsterDecks === undefined
      ? createMonsterDecks()
      : options.monsterDecks;
  const droppedTreasure = new DroppedTreasure(droppedTreasureStore);
  const clearedRooms = new ClearedRooms(clearedRoomStore);
  const discoverers = readSecretDoorDiscoverersFromStore(doorStore);
  const secretDoorsFound = new SecretDoorsFoundRepository(discoverers);
  if (options.foundSecretDoors !== undefined) {
    for (const door of options.foundSecretDoors) {
      secretDoorsFound.recordFound(piece.identifier, door);
    }
    writeSecretDoorDiscoverersToStore(doorStore, secretDoorsFound.discoverers);
  }
  const turn = readTurnFromStore(doorStore);
  const player: SeatedPlayer = {
    identifier: piece.identifier,
    characterClass,
    treasure: heroTreasure,
    turnsToSkip: 0,
    cagedInSpaceIdentifier: undefined,
  };
  const gameContext: GameContext = {
    die,
    eventBus,
    boardPositionStore,
    clearedRoomStore,
    droppedTreasureStore,
    heroTreasureStore,
    treasureDecksStore,
    monsterInPlayStore,
    doorStore,
    savedGameStore,
    board,
    treasureDecks,
    monsterDecks,
    heroTreasure,
    monsterInPlay: undefined,
    droppedTreasure,
    clearedRooms,
    secretDoorsFound,
    player,
    turn,
  };
  const placed = placeOnSavedSpace(piece, gameContext);
  registerEventHandlers(gameContext, piece.identifier);
  return {
    piece: placed,
    characterClass,
    die,
    turn,
    heroTreasure: gameContext.heroTreasure,
    clearedRooms: gameContext.clearedRooms,
    gameContext,
  };
}

function placeOnSavedSpace(piece: Piece, gameContext: GameContext): Piece {
  const savedSpaceQuery = new SavedSpaceQuery(gameContext);
  const savedSpace = savedSpaceQuery.call(piece.identifier);
  if (savedSpace !== undefined) {
    return placePieceOnSpace(piece, savedSpace.identifier);
  }
  const changePieceLocationCommand = new ChangePieceLocation(gameContext);
  changePieceLocationCommand.call(
    piece.identifier,
    piece.spaceIdentifier,
    "step",
  );
  return piece;
}

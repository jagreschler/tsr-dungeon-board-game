import type { Board } from "../../src/models/board.ts";
import type { TreasureDecks } from "../../src/catalogs/treasure-decks.ts";
import type { MonsterDecks } from "../../src/catalogs/monster-decks.ts";
import type { GameContext } from "../../src/contexts/game-context.ts";
import { EventBus } from "../../src/events/event-bus.ts";
import { ClearedRooms } from "../../src/repositories/cleared-rooms.ts";
import { Deck } from "../../src/models/deck.ts";
import { FairDie, type Die } from "../../src/models/die.ts";
import { DroppedTreasure } from "../../src/repositories/dropped-treasure.ts";
import { HeroTreasure } from "../../src/models/hero-treasure.ts";
import type { SeatedPlayer } from "../../src/models/seated-player.ts";
import { SecretDoorsFoundRepository } from "../../src/repositories/secret-doors-found-repository.ts";
import type { TreasureCard } from "../../src/models/treasure-card.ts";
import type { BoardPositionStore } from "../../src/repositories/board-position-repository.ts";
import type { ClearedRoomStore } from "../../src/repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../../src/repositories/dropped-treasure-repository.ts";
import type { HeroTreasureStore } from "../../src/repositories/hero-treasure-repository.ts";
import type { TreasureDecksStore } from "../../src/repositories/treasure-decks-repository.ts";
import type { MonsterInPlayStore } from "../../src/repositories/monster-in-play-repository.ts";
import { MemoryStore } from "../../src/repositories/memory-store.ts";
import {
  readSecretDoorDiscoverersFromStore,
  type DoorStore,
} from "../../src/repositories/secret-door-discoverers-repository.ts";
import { readTurnFromStore } from "../../src/repositories/turn-repository.ts";
import type { SavedGameStore } from "../../src/repositories/saved-game-repository.ts";

export type TestGameContextOverrides = {
  boardPositionStore?: BoardPositionStore;
  clearedRoomStore?: ClearedRoomStore;
  droppedTreasureStore?: DroppedTreasureStore;
  heroTreasureStore?: HeroTreasureStore;
  treasureDecksStore?: TreasureDecksStore;
  monsterInPlayStore?: MonsterInPlayStore;
  doorStore?: DoorStore;
  savedGameStore?: SavedGameStore;
  board?: Board;
  treasureDecks?: TreasureDecks;
  heroTreasure?: HeroTreasure;
  droppedTreasure?: DroppedTreasure;
  clearedRooms?: ClearedRooms;
  secretDoorsFound?: SecretDoorsFoundRepository;
  monsterDecks?: MonsterDecks;
};

export function buildGameContextForTest(
  die: Die = new FairDie(),
  overrides: TestGameContextOverrides = {},
): GameContext {
  const eventBus = new EventBus();
  const boardPositionStore = overrides.boardPositionStore ?? new MemoryStore();
  const clearedRoomStore = overrides.clearedRoomStore ?? new MemoryStore();
  const droppedTreasureStore =
    overrides.droppedTreasureStore ?? new MemoryStore();
  const heroTreasureStore = overrides.heroTreasureStore ?? new MemoryStore();
  const treasureDecksStore =
    overrides.treasureDecksStore === undefined
      ? new MemoryStore()
      : overrides.treasureDecksStore;
  const monsterInPlayStore =
    overrides.monsterInPlayStore ?? new MemoryStore();
  const doorStore = overrides.doorStore ?? new MemoryStore();
  const savedGameStore =
    overrides.savedGameStore === undefined
      ? new MemoryStore()
      : overrides.savedGameStore;
  const board = overrides.board ?? emptyBoard();
  const treasureDecks = overrides.treasureDecks ?? emptyTreasureDecks();
  const monsterDecks =
    overrides.monsterDecks === undefined
      ? emptyMonsterDecks()
      : overrides.monsterDecks;
  const heroTreasure = overrides.heroTreasure ?? new HeroTreasure();
  const droppedTreasure =
    overrides.droppedTreasure ?? new DroppedTreasure(droppedTreasureStore);
  const clearedRooms =
    overrides.clearedRooms ?? new ClearedRooms(clearedRoomStore);
  const discoverers = readSecretDoorDiscoverersFromStore(doorStore);
  const secretDoorsFound =
    overrides.secretDoorsFound ?? new SecretDoorsFoundRepository(discoverers);
  const turn = readTurnFromStore(doorStore);
  const player: SeatedPlayer = {
    identifier: "hero",
    characterClass: "hero",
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
  return gameContext;
}

function emptyBoard(): Board {
  const board: Board = {
    spaces: [],
    connections: [],
  };
  return board;
}

export function monsterDecksWithLevel1(level1Deck: Deck<string>): MonsterDecks {
  const monsterDecks = emptyMonsterDecks();
  monsterDecks[1] = level1Deck;
  return monsterDecks;
}

function emptyMonsterDecks(): MonsterDecks {
  const monsterDecks: MonsterDecks = {
    1: new Deck<string>([]),
    2: new Deck<string>([]),
    3: new Deck<string>([]),
    4: new Deck<string>([]),
    5: new Deck<string>([]),
    6: new Deck<string>([]),
  };
  return monsterDecks;
}

function emptyTreasureDecks(): TreasureDecks {
  const decks: TreasureDecks = {
    1: new Deck<TreasureCard>([]),
    2: new Deck<TreasureCard>([]),
    3: new Deck<TreasureCard>([]),
    4: new Deck<TreasureCard>([]),
    5: new Deck<TreasureCard>([]),
    6: new Deck<TreasureCard>([]),
  };
  return decks;
}

import type { Board } from "../board/board.ts";
import type { TreasureDecks } from "../catalogs/treasure-decks.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { EventBus } from "../events/event-bus.ts";
import { ClearedRooms } from "../models/cleared-rooms.ts";
import { Deck } from "../models/deck.ts";
import { FairDie, type Die } from "../models/die.ts";
import { DroppedTreasure } from "../models/dropped-treasure.ts";
import { HeroTreasure } from "../models/hero-treasure.ts";
import type { SeatedPlayer } from "../models/seated-player.ts";
import { SecretDoorDiscoveries } from "../models/secret-door-discoveries.ts";
import { SecretDoorsFound } from "../models/secret-doors-found.ts";
import type { TreasureCard } from "../models/treasure-card.ts";
import type { BoardPositionStore } from "../repositories/board-position-repository.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../repositories/dropped-treasure-repository.ts";
import { MemoryStore } from "../repositories/memory-store.ts";
import type { DoorStore } from "../repositories/secret-door-discoverers-repository.ts";
import { readTurnFromStore } from "../repositories/turn-repository.ts";

export type TestGameContextOverrides = {
  boardPositionStore?: BoardPositionStore;
  clearedRoomStore?: ClearedRoomStore;
  droppedTreasureStore?: DroppedTreasureStore;
  doorStore?: DoorStore;
  board?: Board;
  treasureDecks?: TreasureDecks;
  heroTreasure?: HeroTreasure;
  droppedTreasure?: DroppedTreasure;
  clearedRooms?: ClearedRooms;
  secretDoorsFound?: SecretDoorsFound;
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
  const doorStore = overrides.doorStore ?? new MemoryStore();
  const board = overrides.board ?? emptyBoard();
  const treasureDecks = overrides.treasureDecks ?? emptyTreasureDecks();
  const heroTreasure = overrides.heroTreasure ?? new HeroTreasure();
  const droppedTreasure =
    overrides.droppedTreasure ?? new DroppedTreasure(droppedTreasureStore);
  const clearedRooms =
    overrides.clearedRooms ?? new ClearedRooms(clearedRoomStore);
  const secretDoorsFound =
    overrides.secretDoorsFound ?? new SecretDoorsFound(doorStore);
  const secretDoorDiscoveries = SecretDoorDiscoveries.open(
    "hero",
    secretDoorsFound,
  );
  const events = new EventTarget();
  const turn = readTurnFromStore(doorStore);
  const player: SeatedPlayer = {
    identifier: "hero",
    characterClass: "hero",
    treasure: heroTreasure,
    turnsToSkip: 0,
  };
  const gameContext: GameContext = {
    die,
    eventBus,
    boardPositionStore,
    clearedRoomStore,
    droppedTreasureStore,
    doorStore,
    board,
    treasureDecks,
    heroTreasure,
    droppedTreasure,
    clearedRooms,
    secretDoorDiscoveries,
    secretDoorsFound,
    player,
    turn,
    events,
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

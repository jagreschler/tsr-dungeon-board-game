import type { Board } from "../board/board.ts";
import { shuffledLevel1MonsterDeck } from "../catalogs/level-1-monster-deck.ts";
import {
  shuffledTreasureDecks,
  type TreasureDecks,
} from "../catalogs/treasure-decks.ts";
import { ChangePieceLocation } from "../commands/change-piece-location.ts";
import { HeroAttackMonster } from "../commands/hero-attack-monster.ts";
import { TreasureDrop } from "../commands/treasure-drop.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { EventBus } from "../events/event-bus.ts";
import { DiscoverNewTreasureListener } from "../event-handlers/discover-new-treasure-listener.ts";
import { EndTurnAfterBattleListener } from "../event-handlers/end-turn-after-battle-listener.ts";
import { ForgetSecretDoorsListener } from "../event-handlers/forget-secret-doors-listener.ts";
import { MarkRoomClearedListener } from "../event-handlers/mark-room-cleared-listener.ts";
import { ReclaimDroppedTreasureListener } from "../event-handlers/reclaim-dropped-treasure-listener.ts";
import { RespondToHeroAttackListener } from "../event-handlers/respond-to-hero-attack-listener.ts";
import { RetreatHeroToCorridorListener } from "../event-handlers/retreat-hero-to-corridor-listener.ts";
import { SendHeroToStartListener } from "../event-handlers/send-hero-to-start-listener.ts";
import { SkippedTurnListener } from "../event-handlers/skipped-turn-listener.ts";
import { StopAtUnfoundSecretDoor } from "../event-handlers/stop-at-unfound-secret-door.ts";
import { TreasureDropListener } from "../event-handlers/treasure-drop-listener.ts";
import type { CharacterClass } from "../models/character-class.ts";
import { ClearedRooms } from "../models/cleared-rooms.ts";
import type { Deck } from "../models/deck.ts";
import { FairDie, type Die } from "../models/die.ts";
import { DroppedTreasure } from "../models/dropped-treasure.ts";
import { HeroTreasure } from "../models/hero-treasure.ts";
import { placePieceOnSpace, type Piece } from "../models/piece.ts";
import type { SeatedPlayer } from "../models/seated-player.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { SecretDoorsFoundRepository } from "../repositories/secret-doors-found-repository.ts";
import type { Turn } from "../models/turn.ts";
import { UsableSecretDoorsQuery } from "../queries/usable-secret-doors-query.ts";
import type { BoardPositionStore } from "../repositories/board-position-repository.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../repositories/dropped-treasure-repository.ts";
import { MemoryStore } from "../repositories/memory-store.ts";
import {
  readSecretDoorDiscoverersFromStore,
  writeSecretDoorDiscoverersToStore,
  type DoorStore,
} from "../repositories/secret-door-discoverers-repository.ts";
import { readTurnFromStore } from "../repositories/turn-repository.ts";

export type DungeonSessionOptions = {
  foundSecretDoors?: readonly SecretDoor[];
  characterClass?: CharacterClass;
  die?: Die;
  doorStore?: DoorStore;
  boardPositionStore?: BoardPositionStore;
  monsterDeck?: Deck<string>;
  fight?: HeroAttackMonster;
  eventBus?: EventBus;
  treasureDecks?: TreasureDecks;
  clearedRoomStore?: ClearedRoomStore;
  droppedTreasureStore?: DroppedTreasureStore;
};

export type PreparedDungeonSession = {
  piece: Piece;
  characterClass: CharacterClass;
  die: Die;
  turn: Turn;
  monsterDeck: Deck<string>;
  fight: HeroAttackMonster;
  heroTreasure: HeroTreasure;
  clearedRooms: ClearedRooms;
  gameContext: GameContext;
};

export function prepareDungeonSession(
  session: EventTarget,
  piece: Piece,
  board: Board,
  options: DungeonSessionOptions,
): PreparedDungeonSession {
  const placed = placePieceOnSpace(piece, piece.spaceIdentifier);
  const characterClass =
    options.characterClass === undefined ? "hero" : options.characterClass;
  const die = options.die === undefined ? new FairDie() : options.die;
  const eventBus = options.eventBus ?? new EventBus();
  const boardPositionStore = options.boardPositionStore ?? new MemoryStore();
  const clearedRoomStore = options.clearedRoomStore ?? new MemoryStore();
  const droppedTreasureStore = options.droppedTreasureStore ?? new MemoryStore();
  const doorStore = options.doorStore ?? new MemoryStore();
  const heroTreasure = new HeroTreasure();
  const treasureDecks = options.treasureDecks ?? shuffledTreasureDecks();
  const droppedTreasure = new DroppedTreasure(droppedTreasureStore);
  const clearedRooms = new ClearedRooms(clearedRoomStore);
  const discoverers = readSecretDoorDiscoverersFromStore(doorStore);
  const secretDoorsFound = new SecretDoorsFoundRepository(discoverers);
  if (options.foundSecretDoors !== undefined) {
    for (const door of options.foundSecretDoors) {
      secretDoorsFound.recordFound(placed.identifier, door);
    }
    writeSecretDoorDiscoverersToStore(doorStore, secretDoorsFound.discoverers);
  }
  const turn = readTurnFromStore(doorStore);
  const player: SeatedPlayer = {
    identifier: placed.identifier,
    characterClass,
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
    secretDoorsFound,
    player,
    turn,
    events: session,
  };
  const changePieceLocationCommand = new ChangePieceLocation(gameContext);
  changePieceLocationCommand.call(
    placed.identifier,
    placed.spaceIdentifier,
    session,
    "step",
  );
  const monsterDeck = options.monsterDeck ?? shuffledLevel1MonsterDeck();
  const heroAttackMonsterCommand =
    options.fight ?? new HeroAttackMonster(gameContext);
  const endTurnAfterBattleListener = new EndTurnAfterBattleListener(
    gameContext,
  );
  endTurnAfterBattleListener.listenForBattleConcluded();
  const reclaimDroppedTreasureListener = new ReclaimDroppedTreasureListener(
    gameContext,
  );
  reclaimDroppedTreasureListener.listenForMonsterKilled();
  const discoverNewTreasureListener = new DiscoverNewTreasureListener(
    gameContext,
  );
  discoverNewTreasureListener.listenForMonsterKilled();
  const markRoomClearedListener = new MarkRoomClearedListener(gameContext);
  markRoomClearedListener.listenForMonsterKilled();
  const respondToHeroAttackListener = new RespondToHeroAttackListener(
    gameContext,
  );
  respondToHeroAttackListener.listenForMonsterSurvived(session);
  const treasureDrop = new TreasureDrop(
    gameContext.heroTreasure,
    gameContext.droppedTreasure,
    session,
  );
  const treasureDrops = new TreasureDropListener(treasureDrop, session);
  treasureDrops.listenForHeroHarmEvents();
  const forgetSecretDoorsListener = new ForgetSecretDoorsListener(gameContext);
  forgetSecretDoorsListener.listenForHeroKilled(session, piece.identifier);
  const skippedTurn = new SkippedTurnListener(gameContext);
  skippedTurn.listenForHeroLightlyWounded();
  const stopAtUnfoundSecretDoor = new StopAtUnfoundSecretDoor(gameContext);
  stopAtUnfoundSecretDoor.listenForHeroMoved(session);
  const sendHeroToStartListener = new SendHeroToStartListener(gameContext);
  sendHeroToStartListener.listenForHeroDefeatEvents(session, piece.identifier);
  const retreatHeroToCorridorListener = new RetreatHeroToCorridorListener(
    gameContext,
  );
  retreatHeroToCorridorListener.listenForHeroLightlyWounded(
    session,
    piece.identifier,
    () => {
      const usableSecretDoorsQuery = new UsableSecretDoorsQuery(gameContext);
      return usableSecretDoorsQuery.call(placed.identifier);
    },
  );
  return {
    piece: placed,
    characterClass,
    die,
    turn,
    monsterDeck,
    fight: heroAttackMonsterCommand,
    heroTreasure: gameContext.heroTreasure,
    clearedRooms: gameContext.clearedRooms,
    gameContext,
  };
}

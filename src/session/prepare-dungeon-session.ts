import type { Board } from "../board/board.ts";
import { shuffledLevel1MonsterDeck } from "../catalogs/level-1-monster-deck.ts";
import {
  shuffledTreasureDecks,
  type TreasureDecks,
} from "../catalogs/treasure-decks.ts";
import { TreasureDrop } from "../combat/treasure-drop.ts";
import { ChangePieceLocation } from "../commands/change-piece-location.ts";
import { EndTurn } from "../commands/end-turn.ts";
import { HeroAttackMonster } from "../commands/hero-attack-monster.ts";
import type { GameContext } from "../contexts/game-context.ts";
import { EventBus } from "../events/event-bus.ts";
import { AllowAnotherAttackListener } from "../event-handlers/allow-another-attack-listener.ts";
import { DiscoverNewTreasureListener } from "../event-handlers/discover-new-treasure-listener.ts";
import { EndTurnAfterFightListener } from "../event-handlers/end-turn-after-fight-listener.ts";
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
import { DroppedTreasure } from "../models/dropped-treasure.ts";
import { HeroTreasure } from "../models/hero-treasure.ts";
import type { SecretDoor } from "../models/secret-door.ts";
import { SecretDoorsFound } from "../models/secret-doors-found.ts";
import { placePieceOnSpace, type Piece } from "../pieces/piece.ts";
import type { BoardPositionStore } from "../repositories/board-position-repository.ts";
import type { ClearedRoomStore } from "../repositories/cleared-room-repository.ts";
import type { DroppedTreasureStore } from "../repositories/dropped-treasure-repository.ts";
import { MemoryStore } from "../repositories/memory-store.ts";
import type { DoorStore } from "../repositories/secret-door-discoverers-repository.ts";
import { FairDie, type Die } from "../secret-doors/die.ts";
import { SecretDoorDiscoveries } from "../secret-doors/secret-door-discoveries.ts";
import { Turn } from "../turns/turn.ts";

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
  secretDoors: SecretDoorDiscoveries;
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
  hooks: {
    onFightResolved: () => void;
  },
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
  const secretDoorsFound = new SecretDoorsFound(doorStore);
  const turn = new Turn(session);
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
    turn,
    events: session,
  };
  const changePieceLocationCommand = new ChangePieceLocation(gameContext);
  changePieceLocationCommand.execute(
    placed.identifier,
    placed.spaceIdentifier,
    session,
    "step",
  );
  const secretDoors = SecretDoorDiscoveries.open(
    piece.identifier,
    gameContext,
    options.foundSecretDoors,
  );
  secretDoors.listenForTurnBegan(session);
  if (secretDoors.hasSearchedThisTurn() === true) {
    const endTurnCommand = new EndTurn(gameContext);
    endTurnCommand.execute();
  }
  const monsterDeck = options.monsterDeck ?? shuffledLevel1MonsterDeck();
  const heroAttackMonsterCommand =
    options.fight ?? new HeroAttackMonster(gameContext);
  const allowAnotherAttackListener = new AllowAnotherAttackListener(
    gameContext,
  );
  allowAnotherAttackListener.listenForTurnBegan(heroAttackMonsterCommand);
  const endTurnAfterFightListener = new EndTurnAfterFightListener(gameContext);
  endTurnAfterFightListener.listenForResolvedFight(hooks.onFightResolved);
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
  respondToHeroAttackListener.listenForHeroAttackFailed(session);
  const treasureDrop = new TreasureDrop(
    gameContext.heroTreasure,
    gameContext.droppedTreasure,
    session,
  );
  const treasureDrops = new TreasureDropListener(treasureDrop, session);
  treasureDrops.listenForHeroHarmEvents();
  const forgetSecretDoorsListener = new ForgetSecretDoorsListener(gameContext);
  forgetSecretDoorsListener.listenForHeroKilled(session, piece.identifier);
  const skippedTurn = new SkippedTurnListener(turn, session);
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
    () => secretDoors.usable(),
  );
  return {
    piece: placed,
    characterClass,
    die,
    secretDoors,
    turn,
    monsterDeck,
    fight: heroAttackMonsterCommand,
    heroTreasure: gameContext.heroTreasure,
    clearedRooms: gameContext.clearedRooms,
    gameContext,
  };
}
